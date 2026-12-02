export interface PracticalActionItem {
  id: string;
  scope: 'Cá nhân' | 'Gia đình' | 'Nhà trường' | 'Cộng đồng';
  title: string;
  description: string;
}

export const PROJECT_CONTENT = {
  brand: 'BLUE TRACE',
  title: 'HÀNH TRÌNH BẢO VỆ MÔI TRƯỜNG NƯỚC',
  subtitle: 'Dự án hoạt động trải nghiệm của nhóm 1, tổ 3',
  introHeroImage: '/src/assets/images/intro_ocean_surface_1795690278004.jpg',
  introMessage:
    'Lần lượt khám phá vai trò môi trường, vai trò nguồn nước, thực trạng, hệ quả và giải pháp tại Thành phố Quảng Ninh, rồi thử sức với 9 tình huống Quiz và cam kết hành động xanh.',
  introCta: 'Bắt đầu khám phá',
  journalTransitionQuote:
    'Từ tư liệu và số liệu thực tế tại Thành phố Quảng Ninh, bạn rút ra điều gì quan trọng nhất để giữ sạch nguồn nước?',
  journalTransitionCta: 'Tiếp tục hành trình',
  quizCompleteCta: 'Đến Tổng kết & Cam kết xanh',
  libraryCompleteCta: 'Hoàn thành hành trình',
  dashboardOverview:
    'Tổng hợp hành trình 8 chặng BLUE TRACE: 5 chuyên đề nguồn nước Thành phố Quảng Ninh, thử thách 9 tình huống Quiz kiểm chứng kiến thức và cam kết hành động xanh.',
  dashboardCoreMessage:
    'Bảo vệ nguồn nước Thành phố Quảng Ninh bắt đầu từ việc nhìn đúng thực trạng và thay đổi bền bỉ trong từng thói quen hằng ngày.',
  dashboardClosingQuote:
    'Nước phản chiếu chính những gì con người để lại. Giữ một thói quen sạch hôm nay là giữ sự trong lành cho sông suối và vịnh biển ngày mai.',
};

export const PRACTICAL_ACTIONS: PracticalActionItem[] = [
  {
    id: 'act-oil',
    scope: 'Gia đình',
    title: 'Thu gom dầu ăn thừa, không đổ xuống bồn rửa',
    description:
      'Ngăn dầu mỡ kết mảng trong đường ống dốc đô thị và hạn chế giảm oxy hòa tan ngoài kênh rạch, vịnh biển.',
  },
  {
    id: 'act-plastic',
    scope: 'Cá nhân',
    title: 'Dùng bình nước cá nhân, hạn chế nhựa một lần',
    description:
      'Giảm rác nhựa theo mưa lớn trôi xuống miệng cống đường bao biển và phân rã thành vi nhựa.',
  },
  {
    id: 'act-chemical',
    scope: 'Gia đình',
    title: 'Thu gom riêng pin cũ, thuốc hết hạn và hóa chất',
    description:
      'Không thải chất tẩy rửa đậm đặc hay pin hỏng lẫn vào rác sinh hoạt để bảo vệ mạch nước ngầm.',
  },
  {
    id: 'act-school',
    scope: 'Nhà trường',
    title: 'Khóa vòi nước rò rỉ và giữ sạch rãnh thoát nước lớp học',
    description:
      'Tiết kiệm nguồn nước sạch từ hồ chứa đầu nguồn và không để rác rơi vào mương thoát nước sân trường.',
  },
  {
    id: 'act-community',
    scope: 'Cộng đồng',
    title: 'Bảo vệ rừng ngập mặn và phản ánh điểm xả thải bất thường',
    description:
      'Đồng hành cùng hoạt động làm sạch bờ vịnh ở địa phương và báo kịp thời các dấu hiệu ô nhiễm nước.',
  },
  {
    id: 'act-detergent',
    scope: 'Gia đình',
    title: 'Ưu tiên sản phẩm tẩy rửa phân hủy sinh học',
    description:
      'Giảm phốt phát và chất tẩy hóa học dư thừa đi qua cống rãnh ra cửa sông và vùng nước ven vịnh.',
  },
];
