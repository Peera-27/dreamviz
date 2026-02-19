export default function ContactPage() {
  return (
    <main className="min-h-screen  from-[#0b1020] via-[#070b17] to-[#020617] px-6 py-24">
      <div className="max-w-5xl mx-auto">
        <h1 className="text-4xl font-bold text-violet-400 mb-4">Contact</h1>
        <p className="text-slate-400 mb-12">
          ข้อมูลผู้จัดทำโครงการ DreamViz AI (เพื่อการศึกษา)
        </p>

        <div className="grid md:grid-cols-2 gap-6">
          <div className="bg-white/95 rounded-2xl p-6 shadow-md">
            <h2 className="text-xl font-semibold text-slate-800">
              นายธนวัฒน์ น้อยหัวหาด
            </h2>
            <p className="text-slate-500 mt-2">
              รหัสนักศึกษา: <span className="font-medium">66162110045-4</span>
            </p>
            <p className="text-slate-500 mt-1">
              Email: thanawant2213@gmail.com
            </p>
          </div>

          <div className="bg-white/95 rounded-2xl p-6 shadow-md">
            <h2 className="text-xl font-semibold text-slate-800">
              นายพีรภัทร์ ชมภูศรี
            </h2>
            <p className="text-slate-500 mt-2">
              รหัสนักศึกษา: <span className="font-medium">66162110163-8</span>
            </p>
            <p className="text-slate-500 mt-1">Email: peezxx@gmail.com</p>
          </div>
        </div>

        <p className="text-slate-500 text-sm mt-16">
          * เว็บไซต์นี้จัดทำขึ้นเพื่อการศึกษา ไม่ใช่ระบบทางการแพทย์
        </p>
      </div>
    </main>
  );
}
