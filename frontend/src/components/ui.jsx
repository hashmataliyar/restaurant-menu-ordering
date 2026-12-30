export const money = n => `Rs. ${Number(n || 0).toLocaleString()}`;
export function Loading({ text = "Loading..." }) {
  return <div className="py-16 text-center"><div className="mx-auto mb-3 h-10 w-10 animate-spin rounded-full border-4 border-red-200 border-t-brand" /><p>{text}</p></div>;
}
export function Empty({ title, text }) {
  return <div className="card py-14 text-center"><p className="text-4xl">🍽️</p><h3 className="mt-2 text-lg font-bold">{title}</h3><p className="text-stone-500">{text}</p></div>;
}
export function ErrorBox({ message }) {
  return message ? <div className="mb-4 rounded-lg bg-red-50 px-4 py-3 font-medium text-red-700 ring-1 ring-red-200">{message}</div> : null;
}
export function StatusBadge({ status }) {
  const colors = { Pending: "bg-amber-100 text-amber-800", Preparing: "bg-blue-100 text-blue-800",
    Ready: "bg-green-100 text-green-800", Served: "bg-stone-200 text-stone-700" };
  return <span className={`rounded-full px-3 py-1 text-xs font-bold ${colors[status] || colors.Pending}`}>{status}</span>;
}
