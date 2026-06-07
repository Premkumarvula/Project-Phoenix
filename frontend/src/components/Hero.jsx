import { motion } from "framer-motion";
import prem from "../assets/prem.png";

export default function Hero() {
  return (
    <section className="min-h-screen bg-[#070b14] text-white flex items-center">

      <div className="max-w-7xl mx-auto px-8 grid lg:grid lg:grid-cols-[45%_55%] gap-12 items-center">

        {/* Left Side */}

        <div>

          <p className="text-red-500 font-semibold mb-4 tracking-widest">
            AWS CLOUD ENGINEER • SRE • DEVOPS
          </p>

          <h1 className="text-5xl md:text-7xl font-black leading-tight">
            PREM
            <br />
            KUMAR
            <br />
            <span className="text-red-500">
              VULA
            </span>
          </h1>

          <p className="mt-6 text-gray-300 text-lg max-w-xl">
            Keeping cloud platforms reliable,
            scalable and available 24×7 through
            automation, monitoring, and cloud-native
            engineering practices.
          </p>

          <div className="flex flex-wrap gap-4 mt-8">

            <button className="bg-red-600 hover:bg-red-700 transition px-6 py-3 rounded-xl font-semibold">
              View Projects
            </button>

            <button className="border border-red-500 hover:bg-red-500 transition px-6 py-3 rounded-xl">
              Download Resume
            </button>

          </div>

        </div>

        {/* Right Side */}

        <motion.div
          animate={{
            y: [0, -15, 0],
          }}
          transition={{
            duration: 5,
            repeat: Infinity,
          }}
          className="relative flex justify-center"
        >

          <div className="absolute w-80 h-80 bg-red-600 blur-[120px] opacity-30 rounded-full"></div>

          <img
            src={prem}
            alt="Prem Kumar"
            className="relative z-10 w-[700px] rounded-3xl shadow-2xl"
          />

        </motion.div>

      </div>

    </section>
  );
}