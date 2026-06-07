const projects = [
  {
    title: "Project Phoenix",
    description:
      "End-to-end DevOps portfolio platform deployed on AWS using ECS, Terraform, Jenkins, Docker, Route53 and CloudFront.",
    tech: "AWS • Terraform • Jenkins • ECS • Docker",
  },
  {
    title: "AWS Cost Optimization",
    description:
      "Automated AWS inventory and cost reporting using Python, Lambda, CloudWatch and SNS.",
    tech: "Python • Lambda • CloudWatch • SNS",
  },
  {
    title: "Infrastructure Automation",
    description:
      "Provisioned AWS infrastructure using reusable Terraform modules with remote state management.",
    tech: "Terraform • S3 • DynamoDB",
  },
];

export default function Projects() {
  return (
    <section className="bg-[#0b1120] text-white py-20">
      <div className="max-w-7xl mx-auto px-8">

        <h2 className="text-5xl font-bold text-center mb-12">
          Featured Projects
        </h2>

        <div className="grid lg:grid-cols-3 gap-8">

          {projects.map((project, index) => (
            <div
              key={index}
              className="bg-white/5 border border-white/10 rounded-2xl p-6 hover:border-red-500 transition"
            >
              <h3 className="text-2xl font-bold mb-4">
                {project.title}
              </h3>

              <p className="text-gray-300 mb-4">
                {project.description}
              </p>

              <span className="text-red-400 text-sm">
                {project.tech}
              </span>
            </div>
          ))}

        </div>

      </div>
    </section>
  );
}