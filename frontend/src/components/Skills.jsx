const skills = [
  "AWS",
  "Terraform",
  "Docker",
  "Kubernetes",
  "Jenkins",
  "Git",
  "Linux",
  "Python",
  "Dynatrace",
  "CloudWatch",
  "ECS",
  "Route53",
];

export default function Skills() {
  return (
    <section className="bg-[#070b14] text-white py-20">
      <div className="max-w-7xl mx-auto px-8">

        <h2 className="text-5xl font-bold mb-12 text-center">
          Skills & Technologies
        </h2>

        <div className="grid md:grid-cols-3 lg:grid-cols-4 gap-6">

          {skills.map((skill) => (
            <div
              key={skill}
              className="bg-white/5 border border-white/10 backdrop-blur-md rounded-2xl p-6 text-center hover:border-red-500 transition"
            >
              <h3 className="text-xl font-semibold">
                {skill}
              </h3>
            </div>
          ))}

        </div>
      </div>
    </section>
  );
}