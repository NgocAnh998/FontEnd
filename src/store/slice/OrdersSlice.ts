    import { createSlice, type PayloadAction } from "@reduxjs/toolkit";
    import type { CartItem } from "../../types/product";

    export type OrderStatus =
        | "pending"
        | "processing"
        | "shipping"
        | "completed"
        | "cancelled";

    export interface OrderItem {
        name: string;
        image: string;
        price: number;
        quantity: number;
    }

    export interface Order {
        id: string;
        userId?: string;
        date: string;
        status: OrderStatus;
        total: number;
        items: OrderItem[];
    }

    interface OrdersState {
        items: Order[];
    }

    const initialState: OrdersState = {
        items: [
            {
                id: "HD202611001",
                date: "25/11/2026",
                status: "pending",
                total: 350000,
                items: [
                    {
                        name: "Túi tote handmade",
                        image: "https://images.unsplash.com/photo-1590874103328-eac38a683ce7?w=300",
                        price: 150000,
                        quantity: 1
                    },
                    {
                        name: "Móc khóa len",
                        image: "https://images.unsplash.com/photo-1610701596007-11502861dcfa?w=300",
                        price: 100000,
                        quantity: 2
                    }
                ]
            },
            {
                id: "HD202611002",
                date: "23/11/2026",
                status: "shipping",
                total: 280000,
                items: [
                    {
                        name: "Hoa len handmade",
                        image: "https://images.unsplash.com/photo-1494972308805-463bc619d34e?w=300",
                        price: 280000,
                        quantity: 1
                    }
                ]
            },
            {
                id: "HD202611003",
                date: "20/11/2026",
                status: "completed",
                total: 420000,
                items: [
                    {
                        name: "Gấu bông handmade",
                        image: "https://images.unsplash.com/photo-1559454403-b8fb88521f11?w=300",
                        price: 420000,
                        quantity: 1
                    }
                ]
            },
            {
                id: "HD202611004",
                date: "18/11/2026",
                status: "cancelled",
                total: 120000,
                items: [
                    {
                        name: "Vòng tay handmade",
                        image: "https://images.unsplash.com/photo-1611591437281-460bfbe1220a?w=300",
                        price: 120000,
                        quantity: 1
                    }
                ]
            },
            {
                id: "HD202609001",
                date: "02/09/2026",
                status: "completed",
                total: 150000,
                items: [
                    {
                        name: "Túi tote handmade",
                        image: "",
                        price: 150000,
                        quantity: 1
                    }
                ]
            },
            {
                id: "HD202609002",
                date: "05/09/2026",
                status: "completed",
                total: 90000,
                items: [
                    {
                        name: "Móc khóa len hình mèo",
                        image: "",
                        price: 45000,
                        quantity: 2
                    }
                ]
            },
            {
                id: "HD202609003",
                date: "09/09/2026",
                status: "cancelled",
                total: 120000,
                items: [
                    {
                        name: "Ví đựng thẻ bằng da",
                        image: "",
                        price: 120000,
                        quantity: 1
                    }
                ]
            },
            {
                id: "HD202609004",
                date: "12/09/2026",
                status: "completed",
                total: 240000,
                items: [
                    {
                        name: "Hoa hướng dương móc len",
                        image: "",
                        price: 65000,
                        quantity: 3
                    },
                    {
                        name: "Thiệp sinh nhật giấy cuộn",
                        image: "",
                        price: 45000,
                        quantity: 1
                    }
                ]
            },
            {
                id: "HD202609005",
                date: "17/09/2026",
                status: "completed",
                total: 175000,
                items: [
                    {
                        name: "Gối tựa thêu hình chiếc lá",
                        image: "",
                        price: 175000,
                        quantity: 1
                    }
                ]
            },
            {
                id: "HD202609006",
                date: "21/09/2026",
                status: "cancelled",
                total: 110000,
                items: [
                    {
                        name: "Ví đựng tiền xu móc len",
                        image: "",
                        price: 55000,
                        quantity: 2
                    }
                ]
            },
            {
                id: "HD202609007",
                date: "25/09/2026",
                status: "completed",
                total: 285000,
                items: [
                    {
                        name: "Chậu hoa cúc len mini",
                        image: "",
                        price: 95000,
                        quantity: 3
                    }
                ]
            },
            {
                id: "HD202609008",
                date: "29/09/2026",
                status: "completed",
                total: 220000,
                items: [
                    {
                        name: "Gấu bông len mặc áo yếm",
                        image: "",
                        price: 220000,
                        quantity: 1
                    }
                ]
            },

            {
                id: "HD202610001",
                date: "01/10/2026",
                status: "completed",
                total: 185000,
                items: [
                    {
                        name: "Túi đeo chéo vải bố",
                        image: "",
                        price: 185000,
                        quantity: 1
                    }
                ]
            },
            {
                id: "HD202610002",
                date: "03/10/2026",
                status: "completed",
                total: 160000,
                items: [
                    {
                        name: "Bộ lót ly bằng sợi đay",
                        image: "",
                        price: 80000,
                        quantity: 2
                    }
                ]
            },
            {
                id: "HD202610003",
                date: "06/10/2026",
                status: "cancelled",
                total: 135000,
                items: [
                    {
                        name: "Vòng tay đá thạch anh hồng",
                        image: "",
                        price: 135000,
                        quantity: 1
                    }
                ]
            },
            {
                id: "HD202610004",
                date: "08/10/2026",
                status: "completed",
                total: 260000,
                items: [
                    {
                        name: "Sổ tay bìa kraft đóng chỉ",
                        image: "",
                        price: 65000,
                        quantity: 4
                    }
                ]
            },
            {
                id: "HD202610005",
                date: "11/10/2026",
                status: "completed",
                total: 195000,
                items: [
                    {
                        name: "Búp bê len đội mũ cói",
                        image: "",
                        price: 195000,
                        quantity: 1
                    }
                ]
            },
            {
                id: "HD202610006",
                date: "14/10/2026",
                status: "completed",
                total: 300000,
                items: [
                    {
                        name: "Túi tote handmade",
                        image: "",
                        price: 150000,
                        quantity: 2
                    }
                ]
            },
            {
                id: "HD202610007",
                date: "17/10/2026",
                status: "completed",
                total: 225000,
                items: [
                    {
                        name: "Túi rút thêu hoa cúc",
                        image: "",
                        price: 75000,
                        quantity: 3
                    }
                ]
            },
            {
                id: "HD202610008",
                date: "20/10/2026",
                status: "completed",
                total: 405000,
                items: [
                    {
                        name: "Bó hoa tulip len ba bông",
                        image: "",
                        price: 180000,
                        quantity: 2
                    },
                    {
                        name: "Thiệp sinh nhật giấy cuộn",
                        image: "",
                        price: 45000,
                        quantity: 1
                    }
                ]
            },
            {
                id: "HD202610009",
                date: "23/10/2026",
                status: "cancelled",
                total: 165000,
                items: [
                    {
                        name: "Khung ảnh gỗ ép hoa khô",
                        image: "",
                        price: 165000,
                        quantity: 1
                    }
                ]
            },
            {
                id: "HD202610010",
                date: "26/10/2026",
                status: "completed",
                total: 380000,
                items: [
                    {
                        name: "Ly gốm men xanh rêu",
                        image: "",
                        price: 190000,
                        quantity: 2
                    }
                ]
            },
            {
                id: "HD202610011",
                date: "28/10/2026",
                status: "completed",
                total: 210000,
                items: [
                    {
                        name: "Giỏ mây đựng trái cây",
                        image: "",
                        price: 210000,
                        quantity: 1
                    }
                ]
            },
            {
                id: "HD202610012",
                date: "31/10/2026",
                status: "completed",
                total: 140000,
                items: [
                    {
                        name: "Nến thơm sáp đậu nành hương cam",
                        image: "",
                        price: 140000,
                        quantity: 1
                    }
                ]
            },

            {
                id: "HD202611005",
                date: "01/11/2026",
                status: "completed",
                total: 250000,
                items: [
                    {
                        name: "Khăn choàng len đan tay",
                        image: "",
                        price: 250000,
                        quantity: 1
                    }
                ]
            },
            {
                id: "HD202611006",
                date: "03/11/2026",
                status: "completed",
                total: 170000,
                items: [
                    {
                        name: "Hộp bút vải chần bông",
                        image: "",
                        price: 85000,
                        quantity: 2
                    }
                ]
            },
            {
                id: "HD202611007",
                date: "05/11/2026",
                status: "cancelled",
                total: 90000,
                items: [
                    {
                        name: "Bông tai đất sét hình cánh hoa",
                        image: "",
                        price: 90000,
                        quantity: 1
                    }
                ]
            },
            {
                id: "HD202611008",
                date: "07/11/2026",
                status: "completed",
                total: 320000,
                items: [
                    {
                        name: "Tranh treo tường macrame",
                        image: "",
                        price: 320000,
                        quantity: 1
                    }
                ]
            },
            {
                id: "HD202611009",
                date: "09/11/2026",
                status: "completed",
                total: 195000,
                items: [
                    {
                        name: "Dây đeo điện thoại hạt cườm",
                        image: "",
                        price: 65000,
                        quantity: 3
                    }
                ]
            },
            {
                id: "HD202611010",
                date: "11/11/2026",
                status: "completed",
                total: 425000,
                items: [
                    {
                        name: "Ly gốm men xanh rêu",
                        image: "",
                        price: 190000,
                        quantity: 2
                    },
                    {
                        name: "Móc khóa len hình mèo",
                        image: "",
                        price: 45000,
                        quantity: 1
                    }
                ]
            },
            {
                id: "HD202611011",
                date: "13/11/2026",
                status: "completed",
                total: 145000,
                items: [
                    {
                        name: "Mũ len quả trám",
                        image: "",
                        price: 145000,
                        quantity: 1
                    }
                ]
            },
            {
                id: "HD202611012",
                date: "15/11/2026",
                status: "completed",
                total: 310000,
                items: [
                    {
                        name: "Nến thơm hoa oải hương",
                        image: "",
                        price: 155000,
                        quantity: 2
                    }
                ]
            },
            {
                id: "HD202611013",
                date: "17/11/2026",
                status: "cancelled",
                total: 245000,
                items: [
                    {
                        name: "Bình hoa gốm miệng hẹp",
                        image: "",
                        price: 245000,
                        quantity: 1
                    }
                ]
            },
            {
                id: "HD202611014",
                date: "19/11/2026",
                status: "completed",
                total: 350000,
                items: [
                    {
                        name: "Thỏ bông vải cotton",
                        image: "",
                        price: 160000,
                        quantity: 2
                    },
                    {
                        name: "Nhẫn hạt cườm",
                        image: "",
                        price: 30000,
                        quantity: 1
                    }
                ]
            },
            {
                id: "HD202611015",
                date: "20/11/2026",
                status: "completed",
                total: 540000,
                items: [
                    {
                        name: "Bó hoa tulip len ba bông",
                        image: "",
                        price: 180000,
                        quantity: 3
                    }
                ]
            },
            {
                id: "HD202611016",
                date: "22/11/2026",
                status: "completed",
                total: 230000,
                items: [
                    {
                        name: "Khay gỗ đựng trang sức",
                        image: "",
                        price: 115000,
                        quantity: 2
                    }
                ]
            },
            {
                id: "HD202611017",
                date: "24/11/2026",
                status: "completed",
                total: 280000,
                items: [
                    {
                        name: "Khăn trải bàn nhuộm chàm",
                        image: "",
                        price: 280000,
                        quantity: 1
                    }
                ]
            },
            {
                id: "HD202611018",
                date: "26/11/2026",
                status: "shipping",
                total: 260000,
                items: [
                    {
                        name: "Chuông gió bằng vỏ sò",
                        image: "",
                        price: 130000,
                        quantity: 2
                    }
                ]
            },
            {
                id: "HD202611019",
                date: "27/11/2026",
                status: "completed",
                total: 180000,
                items: [
                    {
                        name: "Chậu cây đất nung vẽ tay",
                        image: "",
                        price: 90000,
                        quantity: 2
                    }
                ]
            },
            {
                id: "HD202611020",
                date: "28/11/2026",
                status: "processing",
                total: 375000,
                items: [
                    {
                        name: "Dây chuyền mặt gốm hoa nhí",
                        image: "",
                        price: 125000,
                        quantity: 3
                    }
                ]
            },
            {
                id: "HD202611021",
                date: "29/11/2026",
                status: "shipping",
                total: 440000,
                items: [
                    {
                        name: "Gấu bông len mặc áo yếm",
                        image: "",
                        price: 220000,
                        quantity: 2
                    }
                ]
            },
            {
                id: "HD202611022",
                date: "30/11/2026",
                status: "pending",
                total: 150000,
                items: [
                    {
                        name: "Lịch để bàn đế gỗ",
                        image: "",
                        price: 150000,
                        quantity: 1
                    }
                ]
            },

            {
                id: "HD202612001",
                date: "01/12/2026",
                status: "completed",
                total: 290000,
                items: [
                    {
                        name: "Mũ len quả trám",
                        image: "",
                        price: 145000,
                        quantity: 2
                    }
                ]
            },
            {
                id: "HD202612002",
                date: "02/12/2026",
                status: "completed",
                total: 500000,
                items: [
                    {
                        name: "Khăn choàng len đan tay",
                        image: "",
                        price: 250000,
                        quantity: 2
                    }
                ]
            },
            {
                id: "HD202612003",
                date: "03/12/2026",
                status: "cancelled",
                total: 105000,
                items: [
                    {
                        name: "Thẻ đánh dấu sách ép hoa",
                        image: "",
                        price: 35000,
                        quantity: 3
                    }
                ]
            },
            {
                id: "HD202612004",
                date: "04/12/2026",
                status: "completed",
                total: 235000,
                items: [
                    {
                        name: "Bó hoa tulip len ba bông",
                        image: "",
                        price: 180000,
                        quantity: 1
                    },
                    {
                        name: "Dây buộc tóc lụa",
                        image: "",
                        price: 55000,
                        quantity: 1
                    }
                ]
            },
            {
                id: "HD202612005",
                date: "05/12/2026",
                status: "completed",
                total: 330000,
                items: [
                    {
                        name: "Khung ảnh gỗ ép hoa khô",
                        image: "",
                        price: 165000,
                        quantity: 2
                    }
                ]
            },
            {
                id: "HD202612006",
                date: "06/12/2026",
                status: "shipping",
                total: 150000,
                items: [
                    {
                        name: "Móc khóa gỗ khắc tên",
                        image: "",
                        price: 50000,
                        quantity: 3
                    }
                ]
            },
            {
                id: "HD202612007",
                date: "07/12/2026",
                status: "processing",
                total: 210000,
                items: [
                    {
                        name: "Dây đeo thẻ macrame",
                        image: "",
                        price: 70000,
                        quantity: 3
                    }
                ]
            },
            {
                id: "HD202612008",
                date: "08/12/2026",
                status: "shipping",
                total: 270000,
                items: [
                    {
                        name: "Đĩa gốm hình chiếc lá",
                        image: "",
                        price: 135000,
                        quantity: 2
                    }
                ]
            },
            {
                id: "HD202612009",
                date: "08/12/2026",
                status: "completed",
                total: 190000,
                items: [
                    {
                        name: "Túi bọc sách họa tiết lá",
                        image: "",
                        price: 95000,
                        quantity: 2
                    }
                ]
            },
            {
                id: "HD202612010",
                date: "09/12/2026",
                status: "processing",
                total: 360000,
                items: [
                    {
                        name: "Bó hoa tulip len ba bông",
                        image: "",
                        price: 180000,
                        quantity: 2
                    }
                ]
            },
            {
                id: "HD202612011",
                date: "10/12/2026",
                status: "pending",
                total: 135000,
                items: [
                    {
                        name: "Kẹp tóc nơ vải nhung",
                        image: "",
                        price: 45000,
                        quantity: 3
                    }
                ]
            },
            {
                id: "HD202612012",
                date: "10/12/2026",
                status: "pending",
                total: 425000,
                items: [
                    {
                        name: "Tranh treo tường macrame",
                        image: "",
                        price: 320000,
                        quantity: 1
                    },
                    {
                        name: "Thẻ đánh dấu sách ép hoa",
                        image: "",
                        price: 35000,
                        quantity: 3
                    }
                ]
            },
        ]
    };

    initialState.items = initialState.items.map((order) => ({
        ...order,
        userId: "2"
    }));


    interface RestoreOrdersAction {
        type: "persist/REHYDRATE";
        key: string;
        payload?: { orders?: OrdersState };
    }

    const OrdersSlice = createSlice({
        name: "orders",
        initialState,

        reducers: {
            // Tạo đơn hàng mới
            placeOrder: {
                reducer: (state, action: PayloadAction<Order>) => {
                    state.items.unshift(action.payload);
                },

                prepare: (items: CartItem[], userId: string) => {
                    const orderItems: OrderItem[] = items.map((item) => ({
                        name: item.name,
                        image: item.image,
                        price: item.price,
                        quantity: item.quantity
                    }));

                    return {
                        payload: {
                            id: `HD${Date.now()}`,
                            userId: userId,
                            date: new Date().toLocaleDateString("en-GB"),
                            status: "pending" as OrderStatus,
                            total: orderItems.reduce(
                                (sum, item) => sum + item.price * item.quantity,
                                0
                            ),
                            items: orderItems
                        }
                    };
                }
            },

            // Admin cập nhật trạng thái đơn hàng
            advanceOrderStatus: (state, action: PayloadAction<string>) => {
                const order = state.items.find(
                    (item) => item.id === action.payload
                );

                if (!order) return;

                if (order.status === "pending") {
                    order.status = "processing";
                } else if (order.status === "processing") {
                    order.status = "shipping";
                } else if (order.status === "shipping") {
                    order.status = "completed";
                }
            },

            // Hủy đơn hàng đang chờ xác nhận
            cancelOrder: (state, action: PayloadAction<string>) => {
                const order = state.items.find(
                    (item) => item.id === action.payload
                );

                if (order && order.status === "pending") {
                    order.status = "cancelled";
                }
            }
        },

        extraReducers: (builder) => {
            builder.addCase("persist/REHYDRATE", (state, action: RestoreOrdersAction) => {
                if (action.key !== "root-v3") return;

                const saved = action.payload?.orders?.items;

                if (!Array.isArray(saved)) return;

                // Bổ sung userId cho các đơn hàng mẫu cũ
                const restoredOrders = saved.map((order) => {
                    const initialOrder = initialState.items.find(
                        (item) => item.id === order.id
                    );

                    return {
                        ...order,
                        userId: order.userId ?? initialOrder?.userId
                    };
                });

                const savedIds = new Set(
                    restoredOrders.map((order) => order.id)
                );

                // Bổ sung những đơn hàng mẫu chưa được lưu
                const missing = initialState.items.filter(
                    (order) => !savedIds.has(order.id)
                );

                state.items = [...restoredOrders, ...missing];
            });
        }
    });

    export const {
        placeOrder,
        advanceOrderStatus,
        cancelOrder
    } = OrdersSlice.actions;

    export default OrdersSlice.reducer;