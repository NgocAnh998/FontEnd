import { useState } from 'react';
import { useAppSelector } from '../../store/hooks';
import type { Order, OrderStatus } from '../../store/slice/OrdersSlice';

type Unit = 'day' | 'month';
type Range = { start: string; end: string };
type Period = { start: number; end: number };
const DAY = 86400000;
const statuses: { key: OrderStatus; label: string; color: string }[] = [
    { key: 'pending', label: 'Chờ xác nhận', color: '#9d650c' },
    { key: 'processing', label: 'Đang xử lý', color: '#6752a8' },
    { key: 'shipping', label: 'Đang giao', color: '#2367a1' },
    { key: 'completed', label: 'Đã giao', color: '#197454' },
    { key: 'cancelled', label: 'Đã hủy', color: '#af404e' }
];
const number = (n: number) => n.toLocaleString('vi-VN', { maximumFractionDigits: 1 });
const iso = (ms: number) => new Date(ms).toISOString().slice(0, 10);
const dateLabel = (ms: number) => iso(ms).split('-').reverse().join('/');
const periodLabel = (p: Period) => dateLabel(p.start) + ' – ' + dateLabel(p.end - DAY);

function orderDate(date: string) {
    const parts = date.split('/');
    return Date.parse(parts.length === 3 ? parts.reverse().join('-') : date);
}

// end là đầu ngày/tháng kế tiếp, nhờ đó vẫn tính toàn bộ ngày kết thúc.
function parseRange(range: Range, unit: Unit): Period | null {
    if (!range.start || !range.end || range.end < range.start) return null;
    const suffix = unit === 'month' ? '-01' : '';
    const start = Date.parse(range.start + suffix);
    const last = new Date(range.end + suffix);
    if (!Number.isFinite(start) || !Number.isFinite(last.getTime())) return null;
    if (unit === 'month') last.setUTCMonth(last.getUTCMonth() + 1);
    else last.setUTCDate(last.getUTCDate() + 1);
    return { start, end: last.getTime() };
}

function previousPeriod(p: Period, unit: Unit): Period {
    if (unit === 'day') return { start: p.start - (p.end - p.start), end: p.start };
    const first = new Date(p.start);
    const end = new Date(p.end);
    const months = (end.getUTCFullYear() - first.getUTCFullYear()) * 12 + end.getUTCMonth() - first.getUTCMonth();
    first.setUTCMonth(first.getUTCMonth() - months);
    return { start: first.getTime(), end: p.start };
}

function inputRange(p: Period, unit: Unit): Range {
    const size = unit === 'month' ? 7 : 10;
    return { start: iso(p.start).slice(0, size), end: iso(p.end - DAY).slice(0, size) };
}

function summarize(orders: Order[], p: Period) {
    const counts: Record<OrderStatus, number> = { pending: 0, processing: 0, shipping: 0, completed: 0, cancelled: 0 };
    let count = 0;
    let revenue = 0;
    for (const order of orders) {
        const time = orderDate(order.date);
        if (!Number.isFinite(time) || time < p.start || time >= p.end) continue;
        count++;
        counts[order.status]++;
        if (order.status === 'completed') revenue += order.total;
    }
    return { counts, count, revenue };
}

type Summary = ReturnType<typeof summarize>;

function RangeInputs({ title, unit, range, change }: {
    title: string; unit: Unit; range: Range; change: (r: Range) => void;
}) {
    return (
        <fieldset className="col-lg-6">
            <legend className="fs-6 fw-semibold">{title}</legend>
            <div className="row g-2">
                {(['start', 'end'] as const).map((key) => (
                    <label className="col-sm-6" key={key}>
                        {key === 'start' ? 'Từ' : 'Đến'}
                        <input type={unit === 'day' ? 'date' : 'month'} className="form-control mt-1" value={range[key]} onChange={(e) => change({ ...range, [key]: e.target.value })} />
                    </label>
                ))}
            </div>
        </fieldset>
    );
}

function Metric({ title, current, base, money = false }: { title: string; current: number; base: number; money?: boolean }) {
    const delta = current - base;
    const suffix = money ? ' ₫' : '';
    const percent = base > 0 ? ' (' + number(Math.abs(delta) / base * 100) + '%)' : '';
    const change = delta === 0 ? 'Không đổi' : (delta > 0 ? 'Tăng ' : 'Giảm ') + number(Math.abs(delta)) + suffix + percent;
    return (
        <div className="col-sm-6 col-xl-3">
            <div className="card shadow-sm h-100"><div className="card-body">
                <h6 className="text-muted">{title}</h6>
                <div className="fs-4 fw-bold">{number(current)}{suffix}</div>
                <div className="small mt-2">{change}</div>
                <small className="text-muted">Kỳ đối chiếu: {number(base)}{suffix}</small>
            </div></div>
        </div>
    );
}

function Pie({ title, data }: { title: string; data: Summary }) {
    let used = 0;
    const slices = statuses.filter(s => data.counts[s.key] > 0).map(s => {
        const start = used;
        used += data.counts[s.key] / data.count * 100;
        return s.color + ' ' + start + '% ' + used + '%';
    });
    return (
        <div className="col-md-6">
            <h6>{title} · {data.count} đơn</h6>
            {data.count === 0 ? <p className="text-muted">Kỳ này chưa có đơn hàng.</p> : (
                <div className="d-flex flex-wrap align-items-center gap-3">
                    <div aria-hidden="true" className="rounded-circle" style={{ width: 132, height: 132, background: 'conic-gradient(' + slices.join(',') + ')' }} />
                    <ul className="list-unstyled small mb-0">
                        {statuses.map(s => <li key={s.key}><span aria-hidden="true" style={{ color: s.color }}>● </span>{s.label}: {data.counts[s.key]} ({number(data.counts[s.key] / data.count * 100)}%)</li>)}
                    </ul>
                </div>
            )}
        </div>
    );
}

function Bars({ current, base }: { current: Summary; base: Summary }) {
    const max = Math.max(1, ...Object.values(current.counts), ...Object.values(base.counts));
    return (
        <div className="overflow-auto">
            <svg viewBox="0 0 620 220" role="img" aria-label="So sánh số đơn theo trạng thái. Cột xanh là kỳ đang xem, cột xám là kỳ đối chiếu." style={{ width: '100%', minWidth: 460, maxHeight: 280 }}>
                <line x1="12" x2="608" y1="177" y2="177" stroke="#adb5bd" />
                {statuses.map((s, i) => {
                    const x = 65 + i * 122;
                    return <g key={s.key}>
                        {[current.counts[s.key], base.counts[s.key]].map((v, j) => {
                            const h = v / max * 140;
                            const left = x - 29 + j * 31;
                            return <g key={j}>
                                <rect x={left} y={177 - h} width="27" height={h} fill={j === 0 ? '#2367a1' : '#8693a0'} />
                                <text x={left + 13} y={169 - h} textAnchor="middle" fontSize="13">{v}</text>
                            </g>;
                        })}
                        <text x={x} y="201" textAnchor="middle" fontSize="13">{s.label}</text>
                    </g>;
                })}
            </svg>
        </div>
    );
}

export default function DashboardAdmin() {
    const orders = useAppSelector(state => state.orders.items);
    const [unit, setUnit] = useState<Unit>('month');
    const [custom, setCustom] = useState(false);
    const [range, setRange] = useState<Range>(() => {
        const dates = orders.map(o => orderDate(o.date)).filter(Number.isFinite);
        const month = iso(dates.reduce((latest, d) => Math.max(latest, d), dates[0] ?? Date.now())).slice(0, 7);
        return { start: month, end: month };
    });
    const [other, setOther] = useState<Range>(() => inputRange(previousPeriod(parseRange(range, 'month')!, 'month'), 'month'));
    const period = parseRange(range, unit);
    const comparison = custom ? parseRange(other, unit) : period && previousPeriod(period, unit);

    function switchUnit(next: Unit) {
        function convert(r: Range): Range {
            const p = parseRange(r, unit);
            return p ? inputRange(p, next) : { start: '', end: '' };
        }
        setRange(convert(range));
        setOther(convert(other));
        setUnit(next);
    }

    const current = period && summarize(orders, period);
    const base = comparison && summarize(orders, comparison);

    return (
        <div className="container-fluid px-0">
            <h3 className="fw-bold mb-3">Thống kê đơn hàng</h3>
            <section className="card shadow-sm mb-4"><div className="card-body">
                <div className="row g-3 mb-3">
                    <label className="col-lg-6">Thống kê theo
                        <select className="form-select mt-1" value={unit} onChange={e => switchUnit(e.target.value === 'month' ? 'month' : 'day')}>
                            <option value="day">Khoảng ngày</option><option value="month">Khoảng tháng</option>
                        </select>
                    </label>
                    <label className="col-lg-6">So sánh với
                        <select className="form-select mt-1" value={custom ? 'custom' : 'previous'} onChange={e => setCustom(e.target.value === 'custom')}>
                            <option value="previous">Kỳ liền trước</option><option value="custom">Kỳ tự chọn</option>
                        </select>
                    </label>
                </div>
                <div className="row g-3">
                    <RangeInputs title="Kỳ đang xem" unit={unit} range={range} change={setRange} />
                    {custom ? <RangeInputs title="Kỳ đối chiếu" unit={unit} range={other} change={setOther} />
                        : comparison && <div className="col-lg-6"><strong>Kỳ đối chiếu</strong><p className="mt-2 mb-0">{periodLabel(comparison)}</p></div>}
                </div>
            </div></section>

            {(!current || !base) ? <div className="alert alert-warning">Chọn đủ hai mốc cho mỗi kỳ. Mốc kết thúc phải bằng hoặc sau mốc bắt đầu.</div> : <>
                <div className="row g-3 mb-4">
                    <Metric title="Tổng đơn" current={current.count} base={base.count} />
                    <Metric title="Đơn đã giao" current={current.counts.completed} base={base.counts.completed} />
                    <Metric title="Đơn đã hủy" current={current.counts.cancelled} base={base.counts.cancelled} />
                    <Metric title="Giá trị đơn đã giao" current={current.revenue} base={base.revenue} money />
                </div>
                <section className="card shadow-sm mb-4"><div className="card-body">
                    <h5>Số đơn theo trạng thái</h5>
                    <p className="small"><span style={{ color: '#2367a1' }}>■</span> Kỳ đang xem　<span style={{ color: '#8693a0' }}>■</span> Kỳ đối chiếu</p>
                    <Bars current={current} base={base} />
                </div></section>
                <section className="card shadow-sm"><div className="card-body">
                    <h5 className="mb-3">Tỷ lệ trạng thái trong từng kỳ</h5>
                    <div className="row g-4"><Pie title="Kỳ đang xem" data={current} /><Pie title="Kỳ đối chiếu" data={base} /></div>
                </div></section>
                <p className="small text-muted mt-3">Đơn được xếp kỳ theo ngày đặt và thống kê theo trạng thái hiện tại.</p>
            </>}
        </div>
    );
}
