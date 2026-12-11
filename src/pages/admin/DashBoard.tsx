import { useState } from 'react';
import { useAppSelector } from '../../store/hooks';
import type { Order, OrderStatus } from '../../store/slice/OrdersSlice';

type Unit = 'day' | 'month';
type Granularity = 'day' | 'week' | 'month';
type Range = { start: string; end: string };
type Period = { start: number; end: number };
type MetricKey = 'revenue' | 'completedCount' | 'aov';
type StatusCounts = Record<OrderStatus, number>;

type TrendPoint = {
    start: number;
    label: string;
    detailLabel: string;
    counts: StatusCounts;
    count: number;
    completedCount: number;
    revenue: number;
    aov: number;
};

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
const emptyCounts = (): StatusCounts => ({ pending: 0, processing: 0, shipping: 0, completed: 0, cancelled: 0 });

function formatMoneyCompact(value: number) {
    const abs = Math.abs(value);
    if (abs >= 1_000_000_000) return number(value / 1_000_000_000) + ' tỷ';
    if (abs >= 1_000_000) return number(value / 1_000_000) + ' tr';
    if (abs >= 1_000) return number(value / 1_000) + ' nghìn';
    return number(value);
}

function orderDate(date: string) {
    const parts = date.split('/');
    return Date.parse(parts.length === 3 ? parts.reverse().join('-') : date);
}

// Mốc kết thúc là đầu ngày/tháng kế tiếp để vẫn tính toàn bộ ngày/tháng kết thúc.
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
    const counts = emptyCounts();
    let count = 0;
    let revenue = 0;
    for (const order of orders) {
        const time = orderDate(order.date);
        if (!Number.isFinite(time) || time < p.start || time >= p.end) continue;
        count++;
        counts[order.status]++;
        if (order.status === 'completed') revenue += Number(order.total) || 0;
    }
    return { counts, count, revenue };
}

type Summary = ReturnType<typeof summarize>;

function floorBucket(time: number, granularity: Granularity) {
    const date = new Date(time);
    date.setUTCHours(0, 0, 0, 0);
    if (granularity === 'month') {
        date.setUTCDate(1);
    } else if (granularity === 'week') {
        // Tuần bắt đầu từ thứ Hai.
        date.setUTCDate(date.getUTCDate() - ((date.getUTCDay() + 6) % 7));
    }
    return date.getTime();
}

function nextBucket(time: number, granularity: Granularity) {
    const date = new Date(time);
    if (granularity === 'month') date.setUTCMonth(date.getUTCMonth() + 1);
    else date.setUTCDate(date.getUTCDate() + (granularity === 'week' ? 7 : 1));
    return date.getTime();
}

function shortBucketLabel(time: number, granularity: Granularity) {
    if (granularity === 'month') {
        return new Date(time).toLocaleDateString('vi-VN', { month: '2-digit', year: 'numeric', timeZone: 'UTC' });
    }
    const shortDate = dateLabel(time).slice(0, 5);
    return granularity === 'week' ? 'Tuần ' + shortDate : shortDate;
}

function fullBucketLabel(time: number, granularity: Granularity) {
    if (granularity === 'month') {
        return new Date(time).toLocaleDateString('vi-VN', { month: 'long', year: 'numeric', timeZone: 'UTC' });
    }
    return (granularity === 'week' ? 'Tuần bắt đầu ' : '') + dateLabel(time);
}

// Chỉ tạo chuỗi thời gian từ dữ liệu đơn hàng thật đang có trong Redux.
function buildTrend(orders: Order[], period: Period, granularity: Granularity): TrendPoint[] {
    const buckets = new Map<number, TrendPoint>();
    let cursor = floorBucket(period.start, granularity);
    while (cursor < period.end) {
        buckets.set(cursor, {
            start: cursor,
            label: shortBucketLabel(cursor, granularity),
            detailLabel: fullBucketLabel(cursor, granularity),
            counts: emptyCounts(),
            count: 0,
            completedCount: 0,
            revenue: 0,
            aov: 0
        });
        cursor = nextBucket(cursor, granularity);
    }

    for (const order of orders) {
        const time = orderDate(order.date);
        if (!Number.isFinite(time) || time < period.start || time >= period.end) continue;
        const point = buckets.get(floorBucket(time, granularity));
        if (!point) continue;
        point.count++;
        point.counts[order.status]++;
        if (order.status === 'completed') {
            point.completedCount++;
            point.revenue += Number(order.total) || 0;
        }
    }

    for (const point of buckets.values()) {
        point.aov = point.completedCount > 0 ? point.revenue / point.completedCount : 0;
    }
    return Array.from(buckets.values()).sort((a, b) => a.start - b.start);
}

// Tạo thang đo dễ đọc, ưu tiên các mốc 1 - 2 - 2,5 - 5 - 10.
function getScale(values: number[], integer = false) {
    const maxValue = Math.max(0, ...values);
    if (maxValue === 0) return { step: 1, max: 4 };
    const rawStep = Math.max(maxValue / 4, 0.000001);
    const magnitude = 10 ** Math.floor(Math.log10(rawStep));
    const normalized = rawStep / magnitude;
    const nice = normalized <= 1 ? 1 : normalized <= 2 ? 2 : normalized <= 2.5 ? 2.5 : normalized <= 5 ? 5 : 10;
    let step = nice * magnitude;
    if (integer) step = Math.max(1, Math.ceil(step));
    return { step, max: Math.max(step * 4, 1) };
}

function tickIndexes(length: number, maxTicks = 10) {
    if (length <= 0) return [] as number[];
    if (length <= maxTicks) return Array.from({ length }, (_, index) => index);
    const stride = Math.ceil((length - 1) / (maxTicks - 1));
    const result: number[] = [];
    for (let index = 0; index < length; index += stride) result.push(index);
    if (result[result.length - 1] !== length - 1) result.push(length - 1);
    return result;
}

function metricTitle(metric: MetricKey) {
    if (metric === 'revenue') return 'Doanh thu đơn đã giao';
    if (metric === 'completedCount') return 'Số đơn đã giao';
    return 'Giá trị đơn đã giao trung bình (AOV)';
}

function metricValue(point: TrendPoint, metric: MetricKey) {
    return point[metric];
}

function formatMetricValue(value: number, metric: MetricKey) {
    if (metric === 'completedCount') return number(value) + ' đơn';
    if (metric === 'aov') return number(value) + ' ₫/đơn';
    return number(value) + ' ₫';
}

function formatMetricAxis(value: number, metric: MetricKey) {
    if (metric === 'completedCount') return number(value);
    return formatMoneyCompact(value);
}

function RangeInputs({ title, unit, range, change }: {
    title: string;
    unit: Unit;
    range: Range;
    change: (range: Range) => void;
}) {
    return (
        <fieldset className="col-lg-6">
            <legend className="fs-6 fw-semibold">{title}</legend>
            <div className="row g-2">
                {(['start', 'end'] as const).map((key) => (
                    <label className="col-sm-6" key={key}>
                        {key === 'start' ? 'Từ' : 'Đến'}
                        <input
                            type={unit === 'day' ? 'date' : 'month'}
                            className="form-control mt-1"
                            value={range[key]}
                            onChange={(event) => change({ ...range, [key]: event.target.value })}
                        />
                    </label>
                ))}
            </div>
        </fieldset>
    );
}

function Metric({ title, current, base, money = false }: {
    title: string;
    current: number;
    base: number;
    money?: boolean;
}) {
    const delta = current - base;
    const suffix = money ? ' ₫' : '';
    const percent = base > 0 ? ' (' + number(Math.abs(delta) / base * 100) + '%)' : '';
    const change = delta === 0
        ? 'Không đổi'
        : (delta > 0 ? 'Tăng ' : 'Giảm ') + number(Math.abs(delta)) + suffix + percent;
    return (
        <div className="col-sm-6 col-xl-3">
            <div className="card shadow-sm h-100">
                <div className="card-body">
                    <h6 className="text-muted">{title}</h6>
                    <div className="fs-4 fw-bold">{number(current)}{suffix}</div>
                    <div className="small mt-2">{change}</div>
                    <small className="text-muted">Kỳ đối chiếu: {number(base)}{suffix}</small>
                </div>
            </div>
        </div>
    );
}

function LegendItem({ color, label, line = false }: { color: string; label: string; line?: boolean }) {
    return (
        <span className="d-inline-flex align-items-center gap-2 me-3 mb-1 small">
            {line
                ? <span aria-hidden="true" style={{ display: 'inline-block', width: 22, height: 0, borderTop: `3px solid ${color}`, position: 'relative' }} />
                : <span aria-hidden="true" style={{ display: 'inline-block', width: 12, height: 12, backgroundColor: color, borderRadius: 2 }} />}
            <span>{label}</span>
        </span>
    );
}

function Pie({ title, data }: { title: string; data: Summary }) {
    let used = 0;
    const slices = statuses.filter((status) => data.counts[status.key] > 0).map((status) => {
        const start = used;
        used += data.counts[status.key] / Math.max(data.count, 1) * 100;
        return status.color + ' ' + start + '% ' + used + '%';
    });

    return (
        <div className="col-md-6">
            <h6>{title} · {data.count} đơn</h6>
            {data.count === 0 ? <p className="text-muted">Kỳ này chưa có đơn hàng.</p> : (
                <div className="d-flex flex-wrap align-items-center gap-3">
                    <div
                        aria-hidden="true"
                        className="rounded-circle flex-shrink-0"
                        style={{ width: 132, height: 132, background: 'conic-gradient(' + slices.join(',') + ')' }}
                    />
                    <ul className="list-unstyled small mb-0">
                        {statuses.map((status) => (
                            <li key={status.key} className="mb-1">
                                <span aria-hidden="true" style={{ color: status.color }}>● </span>
                                {status.label}: {data.counts[status.key]} ({number(data.counts[status.key] / Math.max(data.count, 1) * 100)}%)
                            </li>
                        ))}
                    </ul>
                </div>
            )}
        </div>
    );
}

// Biểu đồ cột có lưới, thang đo, số liệu trên cột và nhãn trạng thái xuống dòng.
function Bars({ current, base }: { current: Summary; base: Summary }) {
    const values = statuses.flatMap((status) => [current.counts[status.key], base.counts[status.key]]);
    const scale = getScale(values, true);
    const left = 76;
    const right = 980;
    const top = 42;
    const bottom = 260;
    const height = bottom - top;
    const width = right - left;

    return (
        <div className="overflow-auto">
            <svg viewBox="0 0 1000 330" role="img" aria-label="Biểu đồ cột so sánh số đơn theo từng trạng thái giữa kỳ đang xem và kỳ đối chiếu." style={{ width: '100%', minWidth: 700, height: 'auto' }}>
                {[0, 1, 2, 3, 4].map((tick) => {
                    const value = scale.step * tick;
                    const y = bottom - value / scale.max * height;
                    return (
                        <g key={tick}>
                            <line x1={left} x2={right} y1={y} y2={y} stroke="#e5e9ee" strokeWidth="1" />
                            <text x={left - 12} y={y + 4} textAnchor="end" fontSize="12" fill="#59636e">{number(value)}</text>
                        </g>
                    );
                })}
                <text x="18" y="24" fontSize="12" fill="#59636e">Số đơn</text>
                {statuses.map((status, index) => {
                    const center = left + (index + 0.5) * width / statuses.length;
                    const groupValues = [current.counts[status.key], base.counts[status.key]];
                    const labelLines = status.label.split(' ');
                    return (
                        <g key={status.key}>
                            {groupValues.map((value, seriesIndex) => {
                                const barWidth = 32;
                                const x = center - barWidth - 4 + seriesIndex * (barWidth + 8);
                                const barHeight = value / scale.max * height;
                                const y = bottom - barHeight;
                                return (
                                    <g key={seriesIndex}>
                                        {value > 0 && <rect x={x} y={y} width={barWidth} height={barHeight} rx="3" fill={seriesIndex === 0 ? '#2367a1' : '#aab2bd'} />}
                                        <text x={x + barWidth / 2} y={Math.max(top + 12, y - 7)} textAnchor="middle" fontSize="12" fontWeight="600" fill="#25313c">{number(value)}</text>
                                    </g>
                                );
                            })}
                            <text x={center} y="286" textAnchor="middle" fontSize="12" fill="#343a40">
                                {labelLines.map((word, wordIndex) => (
                                    <tspan key={word} x={center} dy={wordIndex === 0 ? 0 : 15}>{word}</tspan>
                                ))}
                            </text>
                        </g>
                    );
                })}
                <line x1={left} x2={right} y1={bottom} y2={bottom} stroke="#89939d" />
            </svg>
        </div>
    );
}

function LineChart({ points, metric, setMetric }: {
    points: TrendPoint[];
    metric: MetricKey;
    setMetric: (metric: MetricKey) => void;
}) {
    const plot = { left: 78, right: 970, top: 38, bottom: 270 };
    const plotWidth = plot.right - plot.left;
    const plotHeight = plot.bottom - plot.top;
    const values = points.map((point) => metricValue(point, metric));
    const scale = getScale(values, metric === 'completedCount');
    const pointX = (index: number) => points.length <= 1
        ? plot.left + plotWidth / 2
        : plot.left + index * plotWidth / (points.length - 1);
    const pointY = (value: number) => plot.bottom - value / scale.max * plotHeight;
    const linePoints = points.map((point, index) => `${pointX(index)},${pointY(metricValue(point, metric))}`).join(' ');
    const labelsToShow = tickIndexes(points.length, 10);

    return (
        <section className="card shadow-sm mb-4">
            <div className="card-body">
                <div className="d-flex flex-wrap justify-content-between align-items-start gap-2 mb-2">
                    <div>
                        <h5 className="mb-1">Biểu đồ đường — xu hướng theo thời gian</h5>
                        <p className="text-muted small mb-0">Theo dõi chỉ số đã chọn trong kỳ đang xem; rê chuột lên điểm để xem số liệu đầy đủ.</p>
                    </div>
                    <label className="small" style={{ minWidth: 240 }}>
                        Chỉ số hiển thị
                        <select className="form-select form-select-sm mt-1" value={metric} onChange={(event) => setMetric(event.target.value as MetricKey)}>
                            <option value="revenue">Doanh thu đơn đã giao (VNĐ)</option>
                            <option value="completedCount">Số đơn đã giao</option>
                            <option value="aov">Giá trị đơn đã giao trung bình (AOV)</option>
                        </select>
                    </label>
                </div>
                <div className="small text-muted mb-1">Trục dọc: {metric === 'completedCount' ? 'số đơn' : 'VNĐ'} · Trục ngang: ngày/tuần/tháng</div>
                {points.length === 0 ? <p className="text-muted mb-0">Không có khoảng thời gian để vẽ biểu đồ.</p> : (
                    <div className="overflow-auto">
                        <svg viewBox="0 0 1000 330" role="img" aria-label={`Biểu đồ đường ${metricTitle(metric)} theo thời gian.`} style={{ width: '100%', minWidth: 700, height: 'auto' }}>
                            {[0, 1, 2, 3, 4].map((tick) => {
                                const value = scale.step * tick;
                                const y = pointY(value);
                                return (
                                    <g key={tick}>
                                        <line x1={plot.left} x2={plot.right} y1={y} y2={y} stroke="#e5e9ee" />
                                        <text x={plot.left - 12} y={y + 4} textAnchor="end" fontSize="11" fill="#59636e">{formatMetricAxis(value, metric)}</text>
                                    </g>
                                );
                            })}
                            <text x="14" y="22" fontSize="12" fill="#59636e">{metric === 'completedCount' ? 'Số đơn' : 'VNĐ'}</text>
                            {points.length > 1 && <polyline points={linePoints} fill="none" stroke="#2367a1" strokeWidth="3" strokeLinejoin="round" strokeLinecap="round" />}
                            {points.map((point, index) => {
                                const value = metricValue(point, metric);
                                const x = pointX(index);
                                const y = pointY(value);
                                return (
                                    <g key={point.start}>
                                        <circle cx={x} cy={y} r="4" fill="#2367a1" stroke="#ffffff" strokeWidth="1.5">
                                            <title>{point.detailLabel}: {formatMetricValue(value, metric)}</title>
                                        </circle>
                                        {points.length <= 12 && <text x={x} y={Math.max(plot.top + 12, y - 10)} textAnchor="middle" fontSize="10" fontWeight="600" fill="#25313c">{metric === 'completedCount' ? number(value) : formatMoneyCompact(value)}</text>}
                                    </g>
                                );
                            })}
                            {labelsToShow.map((index) => (
                                <text key={points[index].start} x={pointX(index)} y="296" textAnchor="middle" fontSize="11" fill="#59636e">
                                    <title>{points[index].detailLabel}</title>{points[index].label}
                                </text>
                            ))}
                            <line x1={plot.left} x2={plot.right} y1={plot.bottom} y2={plot.bottom} stroke="#89939d" />
                        </svg>
                    </div>
                )}
                <div className="small text-muted mt-2">AOV được tính bằng doanh thu của đơn đã giao chia cho số đơn đã giao trong từng mốc thời gian.</div>
            </div>
        </section>
    );
}

// Biểu đồ kết hợp dùng cột doanh thu và đường số đơn đã giao, với hai thang đo riêng.
function ComboChart({ points }: { points: TrendPoint[] }) {
    const plot = { left: 84, right: 930, top: 42, bottom: 270 };
    const plotWidth = plot.right - plot.left;
    const plotHeight = plot.bottom - plot.top;
    const revenueScale = getScale(points.map((point) => point.revenue));
    const orderScale = getScale(points.map((point) => point.completedCount), true);
    const x = (index: number) => plot.left + (index + 0.5) * plotWidth / Math.max(points.length, 1);
    const yRevenue = (value: number) => plot.bottom - value / revenueScale.max * plotHeight;
    const yOrders = (value: number) => plot.bottom - value / orderScale.max * plotHeight;
    const linePoints = points.map((point, index) => `${x(index)},${yOrders(point.completedCount)}`).join(' ');
    const labelsToShow = tickIndexes(points.length, 10);
    const barWidth = Math.max(3, Math.min(26, plotWidth / Math.max(points.length, 1) * 0.54));

    return (
        <section className="card shadow-sm mb-4">
            <div className="card-body">
                <h5 className="mb-1">Biểu đồ kết hợp — doanh thu và số đơn đã giao</h5>
                <p className="text-muted small mb-2">Cột dùng trục trái (VNĐ); đường dùng trục phải (số đơn). Hai trục riêng giúp tránh so sánh trực tiếp các đơn vị khác nhau.</p>
                <div className="d-flex flex-wrap gap-3 mb-2">
                    <LegendItem color="#2367a1" label="Doanh thu đơn đã giao (trục trái)" />
                    <LegendItem color="#d97706" label="Số đơn đã giao (trục phải)" line />
                </div>
                {points.length === 0 ? <p className="text-muted mb-0">Không có khoảng thời gian để vẽ biểu đồ.</p> : (
                    <div className="overflow-auto">
                        <svg viewBox="0 0 1000 330" role="img" aria-label="Biểu đồ kết hợp doanh thu đơn đã giao và số đơn đã giao theo thời gian, sử dụng hai trục đo riêng." style={{ width: '100%', minWidth: 700, height: 'auto' }}>
                            {[0, 1, 2, 3, 4].map((tick) => {
                                const revenue = revenueScale.step * tick;
                                const orders = orderScale.step * tick;
                                const y = plot.bottom - tick / 4 * plotHeight;
                                return (
                                    <g key={tick}>
                                        <line x1={plot.left} x2={plot.right} y1={y} y2={y} stroke="#e5e9ee" />
                                        <text x={plot.left - 10} y={y + 4} textAnchor="end" fontSize="10" fill="#59636e">{formatMoneyCompact(revenue)}</text>
                                        <text x={plot.right + 12} y={y + 4} textAnchor="start" fontSize="11" fill="#59636e">{number(orders)}</text>
                                    </g>
                                );
                            })}
                            <text x="14" y="22" fontSize="12" fill="#59636e">Doanh thu (VNĐ)</text>
                            <text x="860" y="22" fontSize="12" fill="#59636e">Số đơn</text>
                            {points.map((point, index) => {
                                const barHeight = point.revenue / revenueScale.max * plotHeight;
                                return (
                                    <rect
                                        key={point.start}
                                        x={x(index) - barWidth / 2}
                                        y={plot.bottom - barHeight}
                                        width={barWidth}
                                        height={barHeight}
                                        rx="2"
                                        fill="#2367a1"
                                    >
                                        <title>{point.detailLabel}: doanh thu {number(point.revenue)} ₫</title>
                                    </rect>
                                );
                            })}
                            {points.length > 1 && <polyline points={linePoints} fill="none" stroke="#d97706" strokeWidth="3" strokeLinejoin="round" strokeLinecap="round" />}
                            {points.map((point, index) => (
                                <circle key={point.start} cx={x(index)} cy={yOrders(point.completedCount)} r="4" fill="#d97706" stroke="#ffffff" strokeWidth="1.5">
                                    <title>{point.detailLabel}: {point.completedCount} đơn đã giao</title>
                                </circle>
                            ))}
                            {labelsToShow.map((index) => (
                                <text key={points[index].start} x={x(index)} y="296" textAnchor="middle" fontSize="11" fill="#59636e">
                                    <title>{points[index].detailLabel}</title>{points[index].label}
                                </text>
                            ))}
                            <line x1={plot.left} x2={plot.right} y1={plot.bottom} y2={plot.bottom} stroke="#89939d" />
                        </svg>
                    </div>
                )}
                <p className="small text-warning-emphasis mb-0 mt-2">
                    Chưa có dữ liệu lượt truy cập/phiên nên chưa thể tính tỷ lệ chuyển đổi (CR) chính xác. Đường hiện tại thể hiện số đơn đã giao, không phải CR.
                </p>
            </div>
        </section>
    );
}

// Biểu đồ vùng xếp chồng thể hiện tổng số đơn và phần đóng góp theo trạng thái ở từng mốc.
function StackedAreaChart({ points }: { points: TrendPoint[] }) {
    const plot = { left: 78, right: 970, top: 38, bottom: 270 };
    const plotWidth = plot.right - plot.left;
    const plotHeight = plot.bottom - plot.top;
    const totals = points.map((point) => point.count);
    const scale = getScale(totals, true);
    const bucketX = (index: number) => plot.left + index * plotWidth / Math.max(points.length, 1);
    const y = (value: number) => plot.bottom - value / scale.max * plotHeight;
    const labelsToShow = tickIndexes(points.length, 10);
    const cumulative = Array(points.length).fill(0) as number[];
    const areas = statuses.map((status) => {
        const lower = [...cumulative];
        const upper = points.map((point, index) => lower[index] + point.counts[status.key]);
        const upperPoints = upper.map((value, index) => `${bucketX(index)},${y(value)}`);
        if (points.length > 0) upperPoints.push(`${plot.right},${y(upper[upper.length - 1])}`);
        const lowerPoints: string[] = [];
        if (points.length > 0) lowerPoints.push(`${plot.right},${y(lower[lower.length - 1])}`);
        for (let index = lower.length - 1; index >= 0; index--) {
            lowerPoints.push(`${bucketX(index)},${y(lower[index])}`);
        }
        for (let index = 0; index < cumulative.length; index++) cumulative[index] = upper[index];
        return { status, polygon: [...upperPoints, ...lowerPoints].join(' ') };
    });

    return (
        <section className="card shadow-sm mb-4">
            <div className="card-body">
                <h5 className="mb-1">Biểu đồ vùng xếp chồng — cơ cấu đơn hàng theo trạng thái</h5>
                <p className="text-muted small mb-2">Tổng chiều cao là tổng số đơn trong từng mốc; mỗi vùng màu cho biết số đơn ở một trạng thái.</p>
                <div className="d-flex flex-wrap mb-2">
                    {statuses.map((status) => <LegendItem key={status.key} color={status.color} label={status.label} />)}
                </div>
                {points.length === 0 ? <p className="text-muted mb-0">Không có khoảng thời gian để vẽ biểu đồ.</p> : (
                    <div className="overflow-auto">
                        <svg viewBox="0 0 1000 330" role="img" aria-label="Biểu đồ vùng xếp chồng thể hiện số đơn theo các trạng thái qua thời gian." style={{ width: '100%', minWidth: 700, height: 'auto' }}>
                            {[0, 1, 2, 3, 4].map((tick) => {
                                const value = scale.step * tick;
                                const yTick = plot.bottom - value / scale.max * plotHeight;
                                return (
                                    <g key={tick}>
                                        <line x1={plot.left} x2={plot.right} y1={yTick} y2={yTick} stroke="#e5e9ee" />
                                        <text x={plot.left - 12} y={yTick + 4} textAnchor="end" fontSize="11" fill="#59636e">{number(value)}</text>
                                    </g>
                                );
                            })}
                            <text x="16" y="22" fontSize="12" fill="#59636e">Số đơn</text>
                            {areas.map(({ status, polygon }) => (
                                <polygon key={status.key} points={polygon} fill={status.color} fillOpacity="0.78" stroke={status.color} strokeWidth="1">
                                    <title>{status.label}</title>
                                </polygon>
                            ))}
                            {labelsToShow.map((index) => {
                                const centerX = bucketX(index) + plotWidth / Math.max(points.length, 1) / 2;
                                return (
                                    <text key={points[index].start} x={centerX} y="296" textAnchor="middle" fontSize="11" fill="#59636e">
                                        <title>{points[index].detailLabel}</title>{points[index].label}
                                    </text>
                                );
                            })}
                            <line x1={plot.left} x2={plot.right} y1={plot.bottom} y2={plot.bottom} stroke="#89939d" />
                        </svg>
                    </div>
                )}
                <p className="small text-warning-emphasis mb-0 mt-2">
                    Dữ liệu hiện chưa có kênh bán hàng (Website/App/Sàn TMĐT) hoặc nhóm khách hàng. Vì vậy biểu đồ đang xếp chồng theo trạng thái đơn hàng, không giả lập doanh thu theo kênh.
                </p>
            </div>
        </section>
    );
}

export default function DashboardAdmin() {
    const orders = useAppSelector((state) => state.orders.items);
    const [unit, setUnit] = useState<Unit>('month');
    const [custom, setCustom] = useState(false);
    const [granularity, setGranularity] = useState<Granularity>('day');
    const [lineMetric, setLineMetric] = useState<MetricKey>('revenue');
    const [range, setRange] = useState<Range>(() => {
        const dates = orders.map((order) => orderDate(order.date)).filter(Number.isFinite);
        const latest = dates.reduce((maxDate, date) => Math.max(maxDate, date), dates[0] ?? Date.now());
        const month = iso(latest).slice(0, 7);
        return { start: month, end: month };
    });
    const [other, setOther] = useState<Range>(() => inputRange(previousPeriod(parseRange(range, 'month')!, 'month'), 'month'));
    const period = parseRange(range, unit);
    const comparison = custom ? parseRange(other, unit) : period && previousPeriod(period, unit);

    function switchUnit(next: Unit) {
        function convert(value: Range): Range {
            const parsed = parseRange(value, unit);
            return parsed ? inputRange(parsed, next) : { start: '', end: '' };
        }
        setRange(convert(range));
        setOther(convert(other));
        setUnit(next);
    }

    const current = period && summarize(orders, period);
    const base = comparison && summarize(orders, comparison);
    const trend = period ? buildTrend(orders, period, granularity) : [];

    return (
        <div className="container-fluid px-0">
            <h3 className="fw-bold mb-3">Thống kê đơn hàng</h3>
            <section className="card shadow-sm mb-4">
                <div className="card-body">
                    <div className="row g-3 mb-3">
                        <label className="col-lg-4">
                            Thống kê theo
                            <select className="form-select mt-1" value={unit} onChange={(event) => switchUnit(event.target.value === 'month' ? 'month' : 'day')}>
                                <option value="day">Khoảng ngày</option>
                                <option value="month">Khoảng tháng</option>
                            </select>
                        </label>
                        <label className="col-lg-4">
                            So sánh với
                            <select className="form-select mt-1" value={custom ? 'custom' : 'previous'} onChange={(event) => setCustom(event.target.value === 'custom')}>
                                <option value="previous">Kỳ liền trước</option>
                                <option value="custom">Kỳ tự chọn</option>
                            </select>
                        </label>
                        <label className="col-lg-4">
                            Gom dữ liệu biểu đồ theo
                            <select className="form-select mt-1" value={granularity} onChange={(event) => setGranularity(event.target.value as Granularity)}>
                                <option value="day">Ngày</option>
                                <option value="week">Tuần (bắt đầu từ thứ Hai)</option>
                                <option value="month">Tháng</option>
                            </select>
                        </label>
                    </div>
                    <div className="row g-3">
                        <RangeInputs title="Kỳ đang xem" unit={unit} range={range} change={setRange} />
                        {custom
                            ? <RangeInputs title="Kỳ đối chiếu" unit={unit} range={other} change={setOther} />
                            : comparison && <div className="col-lg-6"><strong>Kỳ đối chiếu</strong><p className="mt-2 mb-0">{periodLabel(comparison)}</p></div>}
                    </div>
                </div>
            </section>

            {(!current || !base) ? (
                <div className="alert alert-warning">Chọn đủ hai mốc cho mỗi kỳ. Mốc kết thúc phải bằng hoặc sau mốc bắt đầu.</div>
            ) : (
                <>
                    <div className="row g-3 mb-4">
                        <Metric title="Tổng đơn" current={current.count} base={base.count} />
                        <Metric title="Đơn đã giao" current={current.counts.completed} base={base.counts.completed} />
                        <Metric title="Đơn đã hủy" current={current.counts.cancelled} base={base.counts.cancelled} />
                        <Metric title="Giá trị đơn đã giao" current={current.revenue} base={base.revenue} money />
                    </div>

                    <section className="card shadow-sm mb-4">
                        <div className="card-body">
                            <h5 className="mb-1">Số đơn theo trạng thái — so sánh hai kỳ</h5>
                            <p className="text-muted small mb-2">Số liệu trên mỗi cột là số đơn; dùng chú giải màu để phân biệt hai kỳ.</p>
                            <div className="d-flex flex-wrap mb-2">
                                <LegendItem color="#2367a1" label="Kỳ đang xem" />
                                <LegendItem color="#aab2bd" label="Kỳ đối chiếu" />
                            </div>
                            <Bars current={current} base={base} />
                        </div>
                    </section>

                    <LineChart points={trend} metric={lineMetric} setMetric={setLineMetric} />
                    <ComboChart points={trend} />
                    <StackedAreaChart points={trend} />

                    <section className="card shadow-sm">
                        <div className="card-body">
                            <h5 className="mb-3">Tỷ lệ trạng thái trong từng kỳ</h5>
                            <div className="row g-4">
                                <Pie title="Kỳ đang xem" data={current} />
                                <Pie title="Kỳ đối chiếu" data={base} />
                            </div>
                        </div>
                    </section>
                    <p className="small text-muted mt-3 mb-0">
                        Đơn được xếp kỳ theo ngày đặt và thống kê theo trạng thái hiện tại. Doanh thu chỉ cộng các đơn có trạng thái “Đã giao”. Các biểu đồ cập nhật khi danh sách đơn hàng trong Redux thay đổi.
                    </p>
                </>
            )}
        </div>
    );
}
