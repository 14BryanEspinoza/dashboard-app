const statsGrid =
  "mb-8 grid grid-cols-[repeat(auto-fit,minmax(140px,1fr))] gap-4 md:mb-12 md:grid-cols-[repeat(auto-fit,minmax(200px,1fr))] md:gap-6";

const chartCard =
  "flex h-full flex-col rounded-[1.25rem] border border-glass-border bg-glass p-5 shadow-md backdrop-blur-md md:p-6";

const pulse = "animate-pulse rounded-md bg-surface-muted motion-reduce:animate-none";

const KPI_KEYS = ["total-products", "total-stock", "monthly-orders", "monthly-revenue"];

export const DashboardSkeleton = () => (
  <section role="status">
    <span className="sr-only">Cargando panel…</span>

    <div aria-hidden="true">
      <div className="mb-10 flex items-center gap-3">
        <div className={`${pulse} h-10 w-10 lg:hidden`} />

        <div>
          <div className={`${pulse} mb-2 h-7 w-52`} />
          <div className={`${pulse} h-4 w-36`} />
        </div>

        <div className={`${pulse} ml-auto h-9 w-24`} />
      </div>

      <section className={statsGrid}>
        {KPI_KEYS.map((key) => (
          <div
            key={key}
            className="flex flex-col items-center gap-2 rounded-[1.25rem] border border-glass-border bg-glass p-5 text-center shadow-md backdrop-blur-md md:gap-3 md:p-6"
          >
            <div className={`${pulse} h-4 w-24`} />
            <div className={`${pulse} h-8 w-16`} />
            <div className={`${pulse} h-3 w-28`} />
          </div>
        ))}
      </section>

      <section className="grid gap-6 xl:grid-cols-3">
        <div className="xl:col-span-2">
          <div className={chartCard}>
            <div className={`${pulse} mb-8 h-6 w-64`} />
            <div className={`${pulse} h-[250px] w-full rounded-xl xl:h-[300px]`} />
          </div>
        </div>

        <div className={chartCard}>
          <div className={`${pulse} mb-8 h-6 w-56`} />
          <div className={`${pulse} h-[250px] w-full rounded-xl xl:h-[300px]`} />
        </div>
      </section>
    </div>
  </section>
);
