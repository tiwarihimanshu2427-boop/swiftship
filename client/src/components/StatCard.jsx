
function StatCard({ title, value, icon: Icon, color, change }) {
  return (
    <div className="bg-[#111827] border border-gray-800 rounded-2xl p-6">

      <div className="flex items-center justify-between">
        <p className="text-gray-400 text-sm">{title}</p>

        <div className={`p-3 rounded-xl ${color}`}>
          <Icon size={22} />
        </div>
      </div>

      <h2 className="text-3xl font-bold text-white mt-5">
        {value}
      </h2>

      <p className="text-green-400 text-sm mt-3">
        {change}
      </p>

    </div>
  );
}

export default StatCard;
