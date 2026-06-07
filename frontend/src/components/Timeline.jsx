export default function Timeline() {
  return (
    <section className="bg-[#0b1120] text-white py-20">

      <div className="max-w-6xl mx-auto px-8">

        <h2 className="text-5xl font-bold text-center mb-12">
          Experience
        </h2>

        <div className="space-y-8">

          <div className="bg-white/5 p-6 rounded-2xl">
            <h3 className="text-2xl font-bold">
              AWS Cloud Consultant
            </h3>

            <p className="text-red-400">
              Samsung SDS
            </p>

            <ul className="mt-4 text-gray-300">
              <li>• AWS Infrastructure Support</li>
              <li>• Production Incident Management</li>
              <li>• RCA Analysis</li>
              <li>• Monitoring & Reliability</li>
            </ul>
          </div>

          <div className="bg-white/5 p-6 rounded-2xl">
            <h3 className="text-2xl font-bold">
              Site Reliability Engineer
            </h3>

            <p className="text-red-400">
              Max Life Insurance
            </p>

            <ul className="mt-4 text-gray-300">
              <li>• ECS & Cloud Operations</li>
              <li>• Terraform Automation</li>
              <li>• Dynatrace Monitoring</li>
              <li>• Cost Optimization</li>
            </ul>
          </div>

        </div>

      </div>

    </section>
  );
}