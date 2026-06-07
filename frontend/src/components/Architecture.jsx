export default function Architecture() {
  return (
    <section className="bg-[#070b14] text-white py-20">
      <div className="max-w-5xl mx-auto text-center">

        <h2 className="text-5xl font-bold mb-12">
          AWS Architecture
        </h2>

        <div className="space-y-6 text-2xl font-semibold">

          <div className="bg-red-600 p-4 rounded-xl">
            Internet Users
          </div>

          <div>↓</div>

          <div className="bg-white/10 p-4 rounded-xl">
            Route53
          </div>

          <div>↓</div>

          <div className="bg-white/10 p-4 rounded-xl">
            CloudFront
          </div>

          <div>↓</div>

          <div className="bg-white/10 p-4 rounded-xl">
            Application Load Balancer
          </div>

          <div>↓</div>

          <div className="bg-white/10 p-4 rounded-xl">
            ECS Fargate
          </div>

          <div>↓</div>

          <div className="bg-white/10 p-4 rounded-xl">
            CloudWatch Monitoring
          </div>

        </div>
      </div>
    </section>
  );
}