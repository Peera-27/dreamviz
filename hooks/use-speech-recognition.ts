"use client";

import {
  useCallback,
  useEffect,
  useRef,
  useState,
  useSyncExternalStore,
} from "react";

/**
 * Web Speech API ยังไม่อยู่ใน lib.dom ของ TypeScript จึงต้องประกาศเองเท่าที่ใช้จริง
 * ประกาศแค่ฟิลด์ที่แตะ ดีกว่าปล่อยเป็น any ทั้งก้อนแล้วพิมพ์ชื่อฟิลด์ผิดโดยไม่มีใครเตือน
 */
interface SpeechRecognitionAlternative {
  transcript: string;
}
interface SpeechRecognitionResult {
  readonly length: number;
  [index: number]: SpeechRecognitionAlternative;
}
interface SpeechRecognitionResultList {
  readonly length: number;
  [index: number]: SpeechRecognitionResult;
}
interface SpeechRecognitionEventLike {
  results: SpeechRecognitionResultList;
}
interface SpeechRecognitionLike {
  continuous: boolean;
  interimResults: boolean;
  lang: string;
  onresult: ((event: SpeechRecognitionEventLike) => void) | null;
  onend: (() => void) | null;
  onerror: (() => void) | null;
  start(): void;
  stop(): void;
}
type SpeechRecognitionCtor = new () => SpeechRecognitionLike;

declare global {
  interface Window {
    SpeechRecognition?: SpeechRecognitionCtor;
    webkitSpeechRecognition?: SpeechRecognitionCtor;
  }
}

export interface UseSpeechRecognitionOptions {
  /** เรียกทุกครั้งที่มีข้อความใหม่ ส่งเป็นข้อความเต็มที่ควรอยู่ในช่องกรอก */
  onTranscript: (text: string) => void;
  /** ข้อความที่มีอยู่ก่อนกดไมค์ ใช้ต่อหน้าสิ่งที่พูด */
  getBaseText: () => string;
  lang?: string;
}

/**
 * "เบราว์เซอร์นี้มี Web Speech API ไหม" เป็นข้อเท็จจริงนอก React ที่ไม่มีวันเปลี่ยน
 * subscribe จึงเป็นฟังก์ชันเปล่าที่ไม่เคยเรียก listener เลย
 * ประกาศไว้นอกคอมโพเนนต์เพราะ useSyncExternalStore ต้องได้อ้างอิงเดิมทุก render
 */
const neverChanges = () => () => {};

const hasSpeechApi = () =>
  Boolean(window.SpeechRecognition ?? window.webkitSpeechRecognition);

/** ฝั่งเซิร์ฟเวอร์ไม่มี window จึงตอบว่าไม่รองรับไว้ก่อน ปุ่มไมค์จะโผล่หลัง hydrate */
const notSupportedOnServer = () => false;

/**
 * ครอบ Web Speech API ให้ใช้งานง่ายและไม่เบิ้ลข้อความ
 *
 * กับดักหลักคือ event.results สะสมผลของ "ทั้ง session" ไว้เรื่อยๆ
 * ถ้าเอาผลรอบล่าสุดไปต่อท้าย state เดิมทุกครั้ง ข้อความจะซ้ำทวีคูณ
 * จึงประกอบใหม่ทั้งก้อนทุกรอบ: ข้อความก่อนกดไมค์ + ผลรวมของ session นี้
 *
 * supported เริ่มเป็น false เสมอ แล้วค่อยตรวจหลัง mount
 * เพราะฝั่งเซิร์ฟเวอร์ไม่มี window ถ้าเดาตอน render จะ hydrate ไม่ตรง
 */
export function useSpeechRecognition({
  onTranscript,
  getBaseText,
  lang = "th-TH",
}: UseSpeechRecognitionOptions) {
  const supported = useSyncExternalStore(
    neverChanges,
    hasSpeechApi,
    notSupportedOnServer,
  );
  const [recording, setRecording] = useState(false);

  const recognitionRef = useRef<SpeechRecognitionLike | null>(null);
  const baseTextRef = useRef("");

  /**
   * เก็บ callback ล่าสุดไว้ใน ref เพื่อไม่ต้องสร้าง recognition ใหม่ทุกครั้งที่ผู้ใช้พิมพ์
   * (onTranscript ถูกสร้างใหม่ทุก render ถ้าเอาไปใส่ deps ไมค์จะถูกรื้อทิ้งกลางประโยค)
   *
   * ต้องเขียน ref ใน effect ไม่ใช่ระหว่าง render — React 19 ห้ามแตะ ref ตอน render
   * เพราะถ้า render นั้นถูกทิ้งไป ค่าที่เขียนไว้จะค้างอยู่ทั้งที่ไม่มีใครใช้
   */
  const onTranscriptRef = useRef(onTranscript);
  const getBaseTextRef = useRef(getBaseText);

  useEffect(() => {
    onTranscriptRef.current = onTranscript;
    getBaseTextRef.current = getBaseText;
  });

  useEffect(() => {
    const Ctor = window.SpeechRecognition ?? window.webkitSpeechRecognition;
    if (!Ctor) return;

    const recognition = new Ctor();
    recognition.continuous = true;
    recognition.interimResults = true;
    recognition.lang = lang;

    recognition.onresult = (event) => {
      let session = "";
      for (let i = 0; i < event.results.length; i++) {
        session += event.results[i][0].transcript;
      }
      const base = baseTextRef.current;
      onTranscriptRef.current(base ? `${base} ${session}` : session);
    };

    recognition.onend = () => setRecording(false);
    // ไมค์ถูกปฏิเสธหรือขาดเน็ตก็ต้องคืนปุ่มเป็นปกติ ไม่ใช่ค้างว่ากำลังอัดอยู่
    recognition.onerror = () => setRecording(false);

    recognitionRef.current = recognition;

    return () => {
      recognition.onresult = null;
      recognition.onend = null;
      recognition.onerror = null;
      recognition.stop();
      recognitionRef.current = null;
    };
  }, [lang]);

  const toggle = useCallback(() => {
    const recognition = recognitionRef.current;
    if (!recognition) return;

    if (recording) {
      recognition.stop();
      setRecording(false);
      return;
    }

    baseTextRef.current = getBaseTextRef.current();
    recognition.start();
    setRecording(true);
  }, [recording]);

  return { supported, recording, toggle };
}
