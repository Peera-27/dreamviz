export default function ContactPage() {
  return (
    <main className="min-h-screen bg-gradient-to-b from-[#0b1020] via-[#070b17] to-[#020617] px-6 py-24">
      <div className="mx-auto max-w-5xl">
        <h1 className="mb-4 text-4xl font-bold text-violet-400">Contact</h1>
        <p className="mb-12 text-slate-400">
          ข้อมูลผู้จัดทำโครงการ DreamViz AI (เพื่อการศึกษา)
        </p>

        <div className="grid gap-6 md:grid-cols-2">
          <div className="rounded-2xl bg-white/95 p-6 shadow-md">
            <h2 className="text-xl font-semibold text-slate-800">
              นายธนวัฒน์ น้อยหัวหาด
            </h2>
            <p className="mt-2 text-slate-500">
              รหัสนักศึกษา: <span className="font-medium">66162110045-4</span>
            </p>
            <p className="mt-1 text-slate-500">
              Email: thanawant2213@gmail.com
            </p>
          </div>

          <div className="rounded-2xl bg-white/95 p-6 shadow-md">
            <h2 className="text-xl font-semibold text-slate-800">
              นายพีรภัทร์ ชมภูศรี
            </h2>
            <p className="mt-2 text-slate-500">
              รหัสนักศึกษา: <span className="font-medium">66162110163-8</span>
            </p>
            <p className="mt-1 text-slate-500">Email: peezxx@gmail.com</p>
          </div>
        </div>

        <p className="mt-16 text-sm text-slate-500">
          * เว็บไซต์นี้จัดทำขึ้นเพื่อการศึกษา ไม่ใช่ระบบทางการแพทย์
        </p>
      </div>
    </main>
  );
}
