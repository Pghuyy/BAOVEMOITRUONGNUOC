import type { Article, ArticlePartCode } from '../types/journey';

export const ARTICLE_TOPICS: {
  partNumber: 1 | 2 | 3 | 4 | 5;
  code: ArticlePartCode;
  title: string;
  short: string;
}[] = [
  {
    partNumber: 1,
    code: 'moi-truong',
    title: 'Vai trò của môi trường',
    short: 'Phần 1 · Vai trò môi trường',
  },
  {
    partNumber: 2,
    code: 'nguon-nuoc',
    title: 'Vai trò của nguồn nước',
    short: 'Phần 2 · Vai trò nguồn nước',
  },
  {
    partNumber: 3,
    code: 'thuc-trang',
    title: 'Thực trạng hiện nay',
    short: 'Phần 3 · Thực trạng Quảng Ninh',
  },
  {
    partNumber: 4,
    code: 'hau-qua',
    title: 'Nguyên nhân & Hệ quả',
    short: 'Chặng 5 · Nguyên nhân & Hệ quả',
  },
  {
    partNumber: 5,
    code: 'giai-phap',
    title: 'Giải pháp tại Quảng Ninh',
    short: 'Phần 5 · Giải pháp',
  },
];

export const ARTICLES: Article[] = [
  {
    id: 'part-1-moi-truong',
    partNumber: 1,
    partCode: 'moi-truong',
    topicTitle: 'Vai trò của môi trường tại Quảng Ninh',
    title: 'Lá chắn tự nhiên nối rừng đầu nguồn với vịnh biển Quảng Ninh',
    subtitle:
      'Gọn rõ về ba chức năng sống còn và ngưỡng chịu tải của hệ sinh thái đặc thù từ Bình Liêu – Yên Tử xuống vịnh Hạ Long',
    summary:
      'Làm rõ cấu trúc địa hình dốc của Quảng Ninh cùng các số liệu nền tảng: độ che phủ rừng ~55%, >250 km bờ biển, 2.077 đảo và ~3.000 ha rừng ngập mặn Đồng Rui.',
    readTimeMinutes: 5,
    imageUrl: '/src/assets/images/editorial_river_watershed_1795690278584.jpg',
    imageCaption:
      'Thảm thực vật đầu nguồn và vùng ven vịnh tạo thành lá chắn sinh thái liên hoàn tại Quảng Ninh. (Ảnh minh họa sưu tầm phục vụ học tập)',
    keyMetrics: [
      {
        value: '~55%',
        label: 'Độ che phủ rừng',
        detail: 'Khoảng 435.932 ha quy hoạch 3 loại rừng, vượt mức trung bình cả nước.',
      },
      {
        value: '>250 km',
        label: 'Đường bờ biển & 2.077 đảo',
        detail: 'Chiếm phần lớn số đảo cả nước, kèm >40.000 ha bãi triều tự nhiên.',
      },
      {
        value: '~3.000 ha',
        label: 'Rừng ngập mặn Đồng Rui',
        detail: 'Khu vực Tiên Yên – Hải Lạng đóng vai trò lá chắn sóng và bãi giống thủy sản.',
      },
    ],
    sections: [
      {
        heading: '1. Địa hình dốc khiến rừng, đất và biển Quảng Ninh liên kết trực tiếp',
        paragraphs: [
          'Trong một dải đất hẹp theo chiều Bắc – Nam, địa hình Quảng Ninh chuyển nhanh từ sống núi Bình Liêu, Ba Chẽ, dãy Yên Tử – Đông Triều qua thung lũng than Uông Bí – Hòn Gai – Cẩm Phả rồi đổ thẳng xuống 2.077 hòn đảo lớn nhỏ trên vịnh Hạ Long, vịnh Bái Tử Long, Vân Đồn và Cô Tô.',
          'Vì độ dốc lớn, nước mưa từ rừng phòng hộ phía trên chỉ mất vài giờ để dồn qua suối ngắn xuống vịnh Cửa Lục hay bờ biển Cẩm Phả. Mọi thay đổi ở sườn đồi hay cửa sông đều tác động tức thì tới mép nước vịnh.',
        ],
        evidencePoints: [
          'Quy mô sinh thái nén chặt: từ núi cao Đông Bắc xuống >250 km bờ biển và >20.000 ha eo biển, vịnh.',
          'Dẫn chứng thực tế: mưa lớn trên triền núi Yên Tử – Ba Chẽ đổ dồn rất nhanh xuống khu dân cư và bãi triều ven bờ.',
        ],
      },
      {
        heading: '2. Bộ máy điều hòa khí hậu và chắn bão ven bờ Đông Bắc',
        paragraphs: [
          'Quảng Ninh nằm trên hành lang đón gió mùa Đông Bắc vào mùa đông và chịu ảnh hưởng trực tiếp của bão từ Biển Đông vào mùa hạ – thu. Hệ sinh thái tự nhiên chính là tuyến phòng thủ giảm thiểu thiệt hại cho các đô thị ven biển như Bãi Cháy, Hòn Gai và Cẩm Phả.',
        ],
        evidencePoints: [
          'Tường chắn sóng ngoài khơi: hàng nghìn đảo đá vôi vịnh Hạ Long và Bái Tử Long cản gió giật và sóng lớn từ biển khơi.',
          'Bộ giảm xóc vùng triều: gần 3.000 ha rừng ngập mặn Đồng Rui cùng đai rừng Đầm Hà, Quảng Yên giảm xung lực sóng và ngăn mặn lấn sâu vào đồng ruộng.',
          'Điều hòa nhiệt nội địa: 435.932 ha rừng quy hoạch (che phủ ~55%), nổi bật là Yên Tử và Đồng Sơn – Kỳ Thượng, giúp hạ nhiệt mùa hè và lọc bụi công nghiệp – giao thông.',
        ],
        highlight:
          'Rừng đầu nguồn phía Tây Bắc và đai ngập mặn ven biển là hai lá chắn bảo vệ trực tiếp cho nhịp sống đô thị Quảng Ninh.',
      },
      {
        heading: '3. Nguồn vốn sinh thái tạo sinh kế dài hạn thay cho khai thác ngắn hạn',
        paragraphs: [
          'Từ hơn một thế kỷ nay, kinh tế tỉnh gắn với bể than Đông Bắc, đất sét Đông Triều, đá vôi và ngư trường Cô Tô – Vân Đồn – Móng Cái. Tuy nhiên, giá trị bền vững nhất của môi trường Quảng Ninh lại nằm ở tài nguyên tái tạo được.',
        ],
        evidencePoints: [
          'Sinh kế ven biển bền vững: hơn 40.000 ha bãi triều và rừng ngập mặn Đồng Rui tạo bãi giống tự nhiên cho cua biển, sá sùng, ngán, sò huyết nuôi sống hàng nghìn hộ dân.',
          'Nền tảng kinh tế di sản: sức hút du lịch Vịnh Hạ Long phụ thuộc trực tiếp vào độ trong của nước vịnh, cảnh quan karst và không khí biển sạch.',
        ],
      },
      {
        heading: '4. Chức năng tự làm sạch và giới hạn chịu tải sinh thái',
        paragraphs: [
          'Rễ cây trang, đước, vẹt cùng hệ vi sinh vật trong bùn đáy vùng triều ven vịnh Cửa Lục – Quảng Yên âm thầm giữ lại bùn mịn và hấp thụ bớt đạm, lân dư thừa từ dòng chảy đất liền.',
          'Dù vậy, Luật Bảo vệ môi trường (72/2020/QH14) đã nhấn mạnh khái niệm sức tải môi trường: tại những vụng vịnh kín gió, khả năng pha loãng có hạn nên cơ chế tự làm sạch sẽ gãy nhịp nếu chất thải dồn vượt ngưỡng.',
        ],
        evidencePoints: [
          'Dấu hiệu vượt ngưỡng: khi bùn hữu cơ và rác nhựa tích tụ lâu ngày, động vật đáy giảm mạnh và góc kè có mùi hôi rõ rệt lúc triều rút.',
        ],
      },
    ],
    references: [
      'Cổng thông tin điện tử tỉnh Quảng Ninh – Số liệu địa lý tự nhiên, tỷ lệ che phủ rừng (~55%) và 2.077 đảo.',
      'Luật Bảo vệ môi trường (72/2020/QH14) – Nguyên tắc bảo vệ sức tải môi trường.',
      'Báo Quảng Ninh & nghiên cứu hệ sinh thái gần 3.000 ha rừng ngập mặn Đồng Rui (Tiên Yên).',
    ],
  },
  {
    id: 'part-2-nguon-nuoc',
    partNumber: 2,
    partCode: 'nguon-nuoc',
    topicTitle: 'Vai trò của nguồn nước tại Quảng Ninh',
    title: 'Từ hồ Yên Lập đến vịnh Hạ Long: Giữ từng giọt nước vùng sông ngắn dốc',
    subtitle:
      'Giải thích rõ bằng số liệu thủy văn vì sao một tỉnh giáp biển có >8 tỷ m³ nước mặt mỗi năm vẫn có nguy cơ thiếu nước ngọt cục bộ mùa khô',
    summary:
      'Tổng hợp đặc điểm 60–70 sông suối ngắn dốc, phân bố mưa lệch 70–80% vào mùa hạ, vai trò của ~180–190 hồ chứa (đặc biệt hồ Yên Lập 127,5 triệu m³) và vùng nước lợ nuôi biển.',
    readTimeMinutes: 5,
    imageUrl: '/src/assets/images/intro_ocean_surface_1795690278004.jpg',
    imageCaption:
      'Từ nước ngọt đầu nguồn tới mặt biển vịnh Hạ Long, mọi tầng nước tại Quảng Ninh đều liên thông trực tiếp. (Ảnh minh họa sưu tầm phục vụ học tập)',
    keyMetrics: [
      {
        value: '>8 tỷ m³/năm',
        label: '60–70 sông suối chính',
        detail: 'Tổng lượng nước mặt dồi dào nhưng sông ngắn, hẹp, độ dốc lớn nên thoát nhanh ra biển.',
      },
      {
        value: '70–80%',
        label: 'Lượng nước dồn vào tháng 5–9',
        detail: 'Mùa khô tháng 10–4 chỉ còn khoảng 20–25% tổng lượng nước cả năm.',
      },
      {
        value: '127,5 triệu m³',
        label: 'Hồ Yên Lập (mặt nước 12,5 km²)',
        detail: 'Hồ nhân tạo lớn nhất tỉnh trong mạng lưới ~180–190 hồ chứa, tưới >8.300–10.000 ha nông nghiệp.',
      },
    ],
    sections: [
      {
        heading: '1. Đặc thù "60–70 sông suối ngắn dốc" và sự lệch pha hai mùa',
        paragraphs: [
          'Khác vùng đồng bằng có sông lớn chảy chậm, mạng lưới nội tỉnh như sông Ba Chẽ, Tiên Yên, Đá Bạc, Mông Dương và Ka Long đều ngắn, lòng hẹp và độ dốc cao. Tổng lượng nước mặt đạt trên 8 tỷ m³/năm nhưng phần lớn đổ xuống biển rất nhanh sau mưa.',
        ],
        evidencePoints: [
          'Chênh lệch cực đoan: 70–80% tổng lượng nước tập trung vào mùa mưa (tháng 5–9) dễ gây lũ nhanh; 7 tháng mùa khô (tháng 10–4) chỉ còn 20–25% lượng nước.',
          'Hệ quả tự nhiên: nhiều suối đầu nguồn trơ đá cuội vào cuối mùa khô trong khi nước mặn đẩy sâu vào các cửa sông.',
        ],
      },
      {
        heading: '2. Hệ thống 180–190 hồ chứa và tầng nước ngầm nuôi sống đô thị – hải đảo',
        paragraphs: [
          'Để không rơi vào cảnh thiếu nước nửa năm còn lại, Quảng Ninh phải dựa vào mạng lưới 180–190 hồ chứa thủy lợi và nước ngọt chiến lược đóng vai trò "kho dự trữ mùa hạ".',
        ],
        evidencePoints: [
          'Hồ Yên Lập (Quảng Yên – Hạ Long): dung tích 127–127,5 triệu m³ (tối đa 130 triệu m³), lưu vực 182 km² với hơn 138 km² rừng phòng hộ; cấp nước sinh hoạt – công nghiệp cho Hạ Long, Uông Bí, Quảng Yên và tưới 8.300–10.000 ha đất nông nghiệp.',
          'Các hồ trọng điểm khác: hồ Cao Vân (Hạ Long – Cẩm Phả), hồ Khe Chè (Đông Triều), hồ Chúc Bài Sơn (Hải Hà).',
          'Vùng nhạy cảm nước ngầm: khu vực núi đá vôi karst và các xã đảo Cô Tô, Quan Lạn, Minh Châu phụ thuộc nhiều vào hồ nhỏ trên đảo và tầng chứa nước ngầm nông, rất dễ cạn hoặc nhiễm mặn khi bề mặt bị bê tông hóa nhanh.',
        ],
        highlight:
          'Với địa hình dốc sát biển của Quảng Ninh, giọt mưa không được rừng đầu nguồn và hồ chứa giữ lại sẽ thoát tuột ra vịnh chỉ trong vài giờ.',
      },
      {
        heading: '3. Vùng nước lợ – mặn hơn 20.000 ha eo biển, vịnh: Sinh kế và thương hiệu du lịch',
        paragraphs: [
          'Sự hòa trộn giữa nước ngọt từ sông Bạch Đằng, Diễn Vọng, Tiên Yên với nước Biển Đông tạo nên độ mặn và dưỡng chất lý tưởng cho hơn 20.000 ha eo biển, vịnh cùng >40.000 ha bãi triều.',
        ],
        evidencePoints: [
          'Thủy hải sản đặc sản: nuôi dưỡng hàu Thái Bình Dương (Vân Đồn – Quảng Yên), sá sùng (Quan Lạn – Minh Châu), ngán Quảng Yên, tu hài, ghẹ xanh và rạn san hô tầng nông.',
          'Du lịch Di sản Thế giới: sắc nước xanh ngọc Vịnh Hạ Long quyết định trực tiếp trải nghiệm du khách và nguồn thu dịch vụ biển của tỉnh.',
        ],
      },
      {
        heading: '4. Vòng tuần hoàn nước gắn chặt với sức khỏe mỗi gia đình',
        paragraphs: [
          'Khoảng 2/3 cơ thể người là nước; Tổ chức Y tế Thế giới (WHO) khẳng định chất lượng nước sinh hoạt liên hệ trực tiếp tới bệnh đường tiêu hóa, bệnh da liễu và chi phí y tế.',
          'Ở Quảng Ninh, vòng nước khép kín rất gần: nước sạch từ hồ Yên Lập – Cao Vân về vòi nhà dân; nước thải theo dốc đô thị ra vịnh Cửa Lục – Hòn Gai; rồi thủy sản từ chính vùng vịnh lại trở về bữa cơm hằng ngày.',
        ],
      },
    ],
    references: [
      'Cổng TTĐT tỉnh Quảng Ninh – Số liệu >8 tỷ m³/năm nước mặt, phân mùa 70–80% và 180–190 hồ chứa.',
      'Thông số kỹ thuật hồ Yên Lập (127,5 triệu m³, lưu vực 182 km², tưới 8.300–10.000 ha).',
      'Tổ chức Y tế Thế giới (WHO) – Tài liệu nước sạch, vệ sinh môi trường và sức khỏe cộng đồng.',
    ],
  },
  {
    id: 'part-3-thuc-trang',
    partNumber: 3,
    partCode: 'thuc-trang',
    topicTitle: 'Thực trạng hiện nay tại Quảng Ninh',
    title: 'Bốn nguồn áp lực trực tiếp lên nguồn nước Quảng Ninh hiện nay',
    subtitle:
      'Đi thẳng vào số liệu thực tế và chuyển biến quản lý tại đô thị ven vịnh, vùng khai thác than TKV, nuôi biển phao HDPE và nông nghiệp ven sông',
    summary:
      'Phân tích bốn nguồn tác động có thật tại Quảng Ninh: cống chung đô thị dốc, 120–150 triệu m³/năm nước thải mỏ qua xử lý nhưng còn rủi ro mưa bão, chiến dịch xóa hàng triệu phao xốp EPS sang HDPE và ô nhiễm diện nông nghiệp.',
    readTimeMinutes: 6,
    imageUrl: '/src/assets/images/editorial_water_pollution_1795690278210.jpg',
    imageCaption:
      'Khu vực cửa cống và mép nước ven vịnh dễ tích tụ rác nhựa, váng dầu và cặn bùn sau mưa lớn. (Ảnh minh họa sưu tầm phục vụ học tập)',
    keyMetrics: [
      {
        value: '120–150 triệu m³',
        label: 'Nước thải mỏ TKV xử lý/năm',
        detail: 'Hàng chục trạm xử lý kiểm soát pH thấp, sắt, mangan trước khi xả ra nguồn tiếp nhận.',
      },
      {
        value: 'Hàng triệu quả',
        label: 'Thay phao xốp EPS → HDPE',
        detail: 'Quảng Ninh ban hành quy chuẩn địa phương, xử lý xốp thải tại nhà máy xi măng & tái chế.',
      },
      {
        value: '4 nhóm áp lực',
        label: 'Đô thị · Mỏ & Cảng · Nhựa · Nông nghiệp',
        detail: 'Tập trung dày nhất tại dải ven bờ Hạ Long, Cẩm Phả, Vân Đồn và Quảng Yên.',
      },
    ],
    sections: [
      {
        heading: '1. Nước thải đô thị bám sườn đồi dễ tràn cửa xả lúc mưa lớn',
        paragraphs: [
          'Dải đô thị từ Đông Triều, Uông Bí qua Hạ Long, Cẩm Phả tới Móng Cái phát triển dày đặc ngay sát đường bờ biển. Dù tỉnh quyết liệt triển khai Nghị quyết 10-NQ/TU đầu tư nhiều nhà máy xử lý nước thải tập trung, mạng lưới tại một số khu dân cư cũ nằm trên triền dốc Hòn Gai, Bãi Cháy, Cẩm Phả vẫn còn đi chung cống mưa – thải.',
        ],
        evidencePoints: [
          'Điểm nghẽn sau mưa: mưa rào lớn làm quá tải cống chung, đẩy dầu mỡ nhà bếp, chất tẩy rửa phốt phát và hộp xốp – túi ni-lông qua cửa xả sát đường bao biển Trần Quốc Nghiễn hoặc vịnh Cửa Lục.',
          'Dấu vết tại chân kè: khi triều rút dễ thấy bọt xà phòng và rác nhựa mắc ở các khe đá chắn sóng.',
        ],
      },
      {
        heading: '2. Vùng mỏ than & cảng biển: Cải thiện lớn nhờ xử lý tập trung nhưng còn rủi ro mưa bão',
        paragraphs: [
          'Trong hơn một thập kỷ qua, ngành than Quảng Ninh thu hẹp khai thác lộ thiên gần đô thị và đầu tư đồng bộ trạm xử lý nước thải mỏ công suất lớn, chấm dứt phần lớn cảnh suối đen bụi than như trước đây.',
        ],
        evidencePoints: [
          'Dẫn chứng từ TKV: hàng chục trạm xử lý (Công ty Môi trường TKV) xử lý khoảng 120–150 triệu m³ nước thải mỏ/năm đạt quy chuẩn QCVN (khử độ axit pH thấp, tách sắt và mangan).',
          'Rủi ro vẫn hiện hữu: vào các đợt mưa bão kéo dài, dòng chảy mặt qua bãi thải đất đá vẫn có thể kéo bùn khoáng mịn làm đục cục bộ suối Lộ Phong, sông Mông Dương; đồng thời cảng Cái Lân, Cẩm Phả và tàu du lịch đòi hỏi kiểm soát nghiêm nước đáy tàu nhiễm dầu.',
        ],
        highlight:
          'Dải nước sát bờ Quảng Ninh đứng ở giao điểm nhạy cảm: phía trên là sườn đồi đô thị – bãi thải vùng mỏ, phía dưới là cảng biển và ngư trường kín.',
      },
      {
        heading: '3. Cuộc chiến xóa hàng triệu phao xốp EPS sang phao nhựa HDPE trên vịnh',
        paragraphs: [
          'Trước đây, ngư dân tại Vân Đồn, Cẩm Phả, Hạ Long dùng hàng triệu quả phao xốp trắng (EPS) cho lồng bè nuôi hàu và cá biển. Dưới tia cực tím và sóng biển, xốp nhanh chóng giòn vỡ thành mảnh vụn li ti dạt vào hang đá vôi và rừng ngập mặn.',
        ],
        evidencePoints: [
          'Bước ngoặt địa phương: Quảng Ninh là tỉnh đầu tiên cả nước ban hành Quy chuẩn kỹ thuật địa phương về vật liệu nổi nuôi thủy sản, tổ chức thay thế hàng loạt sang phao HDPE bền chắc.',
          'Xử lý chất thải kép: lượng phao xốp tháo dỡ được đưa vào lò nung clinker xi măng thu hồi nhiệt hoặc nghiền ép tái chế; tuy nhiên mảnh xốp vụn tồn lưu và nhựa dùng một lần vẫn tiếp tục trôi dạt nhiều năm.',
        ],
      },
      {
        heading: '4. Ô nhiễm diện nông nghiệp – đầm nuôi và áp lực lên bãi triều',
        paragraphs: [
          'Tại các vùng sản xuất Đông Triều, Quảng Yên, Tiên Yên, Đầm Hà, dư lượng phân đạm, lân, thuốc bảo vệ thực vật từ đồng ruộng cùng nước tháo đáy đầm tôm công nghiệp giàu hữu cơ chảy theo kênh mương ra cửa sông.',
          'Quá trình san lấp hạ tầng ven biển trước đây cũng làm thu hẹp một phần bãi triều tự nhiên — lớp đệm lọc bùn và chất dinh dưỡng trước khi dòng chảy đổ ra vịnh.',
        ],
      },
    ],
    references: [
      'Báo cáo Hiện trạng môi trường tỉnh Quảng Ninh & Nghị quyết 10-NQ/TU về quản lý tài nguyên, bảo vệ môi trường.',
      'Số liệu TKV: 120–150 triệu m³/năm nước thải mỏ qua trạm xử lý (VnEconomy).',
      'Ban Quản lý Vịnh Hạ Long – Quy chuẩn địa phương chuyển đổi phao xốp EPS sang phao HDPE.',
    ],
  },
  {
    id: 'part-4-hau-qua',
    partNumber: 4,
    partCode: 'hau-qua',
    topicTitle: 'Nguyên nhân & Hệ quả tại Quảng Ninh',
    title: 'Chuỗi hệ quả dây chuyền từ cống thải, phú dưỡng tới mâm cơm và đảo xa',
    subtitle:
      'Nhìn thẳng bốn hậu quả rõ nhất khi nguồn nước ven vịnh và hồ chứa bị quá tải: tụt oxy vùng kín, vi nhựa trong hải sản, thiếu nước đảo xa và tổn hại di sản',
    summary:
      'Làm rõ cơ chế phú dưỡng làm tụt oxy hòa tan (DO) tại tùng áng kín, nhuyễn thể ăn lọc hàng chục lít/ngày tích tụ vi nhựa, rủi ro mất trắng lồng bè và cơn khát mùa hạn tại Cô Tô – Quan Lạn.',
    readTimeMinutes: 5,
    imageUrl: '/src/assets/images/editorial_water_pollution_1795690278210.jpg',
    imageCaption:
      'Rác nhựa và phú dưỡng cục bộ trực tiếp thu hẹp không gian sống của thủy sinh vật ven bờ Quảng Ninh. (Ảnh minh họa sưu tầm phục vụ học tập)',
    keyMetrics: [
      {
        value: 'Tụt DO đáy',
        label: 'Phú dưỡng tùng, áng kín',
        detail: 'Xảy ra mạnh vào nắng nóng tháng 7–8 khi tảo nở hoa rồi chết chìm hút cạn oxy.',
      },
      {
        value: 'Hàng chục L/ngày',
        label: 'Nhuyễn thể ăn lọc ven bờ',
        detail: 'Hàu Vân Đồn, ngán Quảng Yên lọc liên tục nên dễ tích tụ vi nhựa và tạp chất.',
      },
      {
        value: 'Chi phí tăng kép',
        label: 'Lọc nước mặt & chở xà lan đảo',
        detail: 'Độ đục hồ chứa tăng đòi hỏi thêm hóa chất; mùa hạn El Nino đe dọa hồ trên đảo.',
      },
    ],
    sections: [
      {
        heading: '1. Phú dưỡng cục bộ và "điểm nghẹt thở" trong tùng, áng kín sóng',
        paragraphs: [
          'Hàng nghìn đảo đá vôi vịnh Hạ Long và Bái Tử Long tạo nên nhiều tùng, áng kín gió. Cấu trúc giúp tàu tránh bão này cũng khiến nước sát bờ trao đổi chậm hơn ngoài khơi.',
        ],
        evidencePoints: [
          'Cơ chế hủy diệt: nitơ và phốt pho từ nước thải đô thị – đầm nuôi gặp nắng gắt tháng 7–8 làm tảo phù du bùng phát, nhuộm nước xanh rêu hoặc nâu đục và chắn ánh nắng xuống đáy.',
          'Đỉnh điểm thiếu oxy: khi tảo tàn chìm xuống đáy, vi khuẩn phân hủy hút cạn oxy hòa tan (DO), khiến cá đáy, ghẹ, ốc, cỏ biển và san hô non rơi vào ngạt cấp tính.',
        ],
      },
      {
        heading: '2. Vi nhựa và vết độc chất đi vòng qua hải sản về mâm cơm địa phương',
        paragraphs: [
          'Hải sản tươi sống là niềm tự hào ẩm thực Quảng Ninh, nhưng chuỗi thức ăn ven bờ lại đưa chính chất thải quay ngược về người tiêu dùng.',
        ],
        evidencePoints: [
          'Nhuyễn thể dễ nhiễm nhất: hàu Thái Bình Dương ở Vân Đồn, ngán Quảng Yên, ngao, vẹm xanh là sinh vật ăn lọc, bơm lọc hàng chục lít nước biển mỗi ngày nên dễ giữ lại hạt vỡ phao xốp EPS, sợi nhựa và vết dầu mỡ.',
          'Khuếch đại sinh học: cá lớn ăn nhiều sinh vật nhỏ làm nồng độ tạp chất tăng dần theo bậc dinh dưỡng, làm gia tăng nguy cơ rối loạn nội tiết và ảnh hưởng gan, thận khi phơi nhiễm kéo dài.',
        ],
        highlight:
          'Mảnh xốp hay túi ni-lông trôi khỏi mắt người ở mép vịnh không biến mất; nó vỡ nhỏ để đi qua con hàu, con cá trở về bàn ăn.',
      },
      {
        heading: '3. Thiệt hại kinh tế ngư dân và gánh nặng nước ngọt mùa khô trên xã đảo',
        paragraphs: [
          'Suy thoái nguồn nước lập tức biến thành chi phí tài chính đè nặng lên cả hệ thống cấp nước đất liền lẫn sinh kế vùng vịnh – hải đảo.',
        ],
        evidencePoints: [
          'Chi phí xử lý nước thô: mỗi trận mưa lũ cuốn bùn đất từ đồi trọc làm đục hồ Yên Lập – Cao Vân buộc nhà máy nước phải tăng hóa chất keo tụ, khử trùng và lọc màng.',
          'Điểm nóng hải đảo & miền núi: các đợt nắng hạn El Nino làm hồ nhỏ tại Cô Tô, Quan Lạn, Minh Châu, Bản Sen (Vân Đồn) xuống gần mực chết, có thời điểm phải vận chuyển nước ngọt từ đất liền bằng xà lan với giá rất cao.',
          'Rủi ro mất trắng lồng bè: một đợt tảo độc nở hoa, váng dầu hoặc bùn khoáng sau bão có thể khiến cả bè cá song, cá giò tích cóp 1–2 năm chết hàng loạt.',
        ],
      },
      {
        heading: '4. Thử thách uy tín Di sản UNESCO và khoảng cách của thế hệ trẻ',
        paragraphs: [
          'Hình ảnh dải rác nhựa hay váng dầu bên mạn tàu dễ làm giảm sút uy tín thương hiệu du lịch Di sản Thiên nhiên Thế giới Vịnh Hạ Long mà tỉnh mất nhiều thập kỷ gây dựng.',
          'Ở góc độ gần gũi hơn, nước ven kè đục và có mùi khiến học sinh thành phố biển ngần ngại bước xuống bãi triều quê hương — làm phai nhạt tình cảm tự nhiên thôi thúc giới trẻ bảo vệ biển.',
        ],
      },
    ],
    references: [
      'UNESCO World Heritage Centre – Báo cáo bảo tồn Di sản Thiên nhiên Thế giới Vịnh Hạ Long.',
      'Viện Tài nguyên và Môi trường Biển – Đánh giá phú dưỡng và vi nhựa ven bờ Bắc Bộ.',
      'Báo cáo phòng chống hạn hán, xâm nhập mặn vùng hải đảo và miền núi tỉnh Quảng Ninh.',
    ],
  },
  {
    id: 'part-5-giai-phap',
    partNumber: 5,
    partCode: 'giai-phap',
    topicTitle: 'Giải pháp tại Quảng Ninh',
    title: 'Lộ trình hành động giữ sạch nguồn nước từ căn bếp tới vịnh Hạ Long',
    subtitle:
      'Bốn nhóm giải pháp thực tế, đo đếm được dành riêng cho học sinh, hộ gia đình, hệ sinh thái và hoạt động kinh tế biển – mỏ tại Quảng Ninh',
    summary:
      'Kết nối hành động tại nguồn (quy tắc 3 bước chặn dầu mỡ bếp, trường học giảm nhựa), giữ vững 55% rừng & ~3.000 ha ngập mặn Đồng Rui, tuần hoàn 120–150 triệu m³ nước mỏ TKV, 100% phao HDPE và giám sát số.',
    readTimeMinutes: 5,
    imageUrl: '/src/assets/images/editorial_clean_water_action_1795690279588.jpg',
    imageCaption:
      'Giải pháp bền vững tại Quảng Ninh là sự kết hợp giữa kỷ luật từ mỗi hộ dân, trường học và phục hồi lá chắn sinh thái ven vịnh. (Ảnh minh họa sưu tầm phục vụ học tập)',
    keyMetrics: [
      {
        value: 'Quy tắc 3 bước',
        label: 'Không đổ dầu thừa xuống cống',
        detail: 'Để nguội – lau chảo bằng giấy – gom vào chai kín tái chế, chặn tắc cống dốc.',
      },
      {
        value: 'Tuần hoàn TKV',
        label: 'Tái sử dụng nước thải mỏ',
        detail: 'Dùng nước sau xử lý để dập bụi đường mỏ, sàng tuyển than và tưới phủ xanh bãi thải.',
      },
      {
        value: 'Không rác nhựa',
        label: 'Phao HDPE & tàu không nhựa 1 lần',
        detail: 'Duy trì chuẩn HDPE ngoài vịnh và kiểm soát rác nhựa trên toàn bộ tàu tham quan.',
      },
    ],
    sections: [
      {
        heading: '1. Chặn dầu mỡ và rác nhựa ngay tại bếp nhà và trường THPT Quảng Ninh',
        paragraphs: [
          'Do địa hình đô thị bám dốc, khoảng cách từ bồn rửa bát ở Hòn Gai, Bãi Cháy, Cẩm Phả hay Uông Bí ra mép vịnh rất ngắn. Giữ sạch từng đường ống gia đình chính là chặn ô nhiễm nhanh nhất.',
        ],
        evidencePoints: [
          'Kỷ luật 3 bước tại bếp: để nguội dầu ăn thừa, dùng giấy lau sạch chảo trước khi rửa, chắt dầu vào chai nhựa kín giao điểm tái chế — tuyệt đối không xả khăn ướt sợi tổng hợp, pin hỏng hay thuốc hết hạn xuống cống.',
          'Việc làm ngay ở trường THPT: mang bình nước cá nhân thay chai nhựa dùng một lần, lập nhóm kiểm tra rò rỉ vòi nước hằng tuần và dọn sạch rác nhựa mắc trước song chắn rác đường bao biển trước mỗi trận mưa lớn.',
        ],
      },
      {
        heading: '2. Bảo vệ 55% độ che phủ rừng đầu nguồn và đai ngập mặn Đồng Rui',
        paragraphs: [
          'Không công nghệ lọc nhân tạo nào bền và tiết kiệm bằng việc giữ nguyên hai tầng lọc sinh thái sẵn có của Quảng Ninh.',
        ],
        evidencePoints: [
          'Đầu nguồn hồ chứa: bảo vệ nghiêm ngặt 138 km² rừng phòng hộ lưu vực hồ Yên Lập cùng vùng rừng Ba Chẽ, Tiên Yên, Bình Liêu, hồ Cao Vân và Chúc Bài Sơn để ngăn xói mòn bùn đất.',
          'Vành đai ven vịnh: giữ nguyên ~3.000 ha rừng ngập mặn Đồng Rui, Đầm Hà, Quảng Yên và nhân rộng cây trang, cây đước quanh vịnh Cửa Lục; chừa khoảng thấm nước đô thị thay cho bê tông hóa kín sườn đồi.',
        ],
        highlight:
          'Mỗi mét vuông rừng ngập mặn giữ được ở Tiên Yên hay Quảng Yên là một trạm lọc sinh học miễn phí hoạt động ngày đêm cho vịnh di sản.',
      },
      {
        heading: '3. Chuyển đổi "nâu" sang "xanh" trong ngành than, cảng biển và nuôi vịnh',
        paragraphs: [
          'Phát triển bền vững tại Quảng Ninh chỉ hoàn chỉnh khi ba lĩnh vực kinh tế trọng điểm đồng loạt áp dụng mô hình tuần hoàn và chuẩn vật liệu xanh.',
        ],
        evidencePoints: [
          'Ngành than tuần hoàn (TKV): nâng chuẩn nước mỏ sau xử lý (trong khối lượng 120–150 triệu m³/năm) để tái sử dụng cho dập bụi, sàng tuyển, tưới cây bãi thải — giảm vừa lượng xả vừa áp lực lấy nước ngọt.',
          'Cảng biển & tàu vịnh: bắt buộc 100% tàu tại cảng Cái Lân, Cẩm Phả, Tuần Châu nộp nước đáy tàu nhiễm dầu lên bờ xử lý; duy trì nghiêm quy định không mang đồ nhựa dùng một lần lên tàu du lịch.',
          'Nuôi biển bền vững: giữ chuẩn 100% phao HDPE, tiếp tục vớt mảnh xốp cũ mắc kẹt trong hang đá và quy hoạch mật độ lồng bè vừa sức tải từng vụng biển.',
        ],
      },
      {
        heading: '4. Giám sát cộng đồng bằng công nghệ số và nếp sống bền bỉ của giới trẻ',
        paragraphs: [
          'Với chiếc điện thoại thông minh, học sinh và người dân có thể chụp ảnh, ghi rõ vị trí – thời điểm khi thấy cửa cống xả đục màu, mùi lạ hoặc váng dầu ven bờ để gửi ngay cho đường dây nóng môi trường địa phương.',
          'Quan trọng nhất là giữ đều đặn thói quen nhỏ hằng ngày: từ chối túi ni-lông – hộp xốp khi đi chợ và du lịch biển Bãi Cháy, Quan Lạn, Cô Tô để sắc xanh Quảng Ninh được bảo vệ bằng hành động thật.',
        ],
      },
    ],
    references: [
      'Đề án chuyển đổi mô hình phát triển từ "nâu" sang "xanh" tỉnh Quảng Ninh.',
      'Ban Quản lý Vịnh Hạ Long – Phong trào "Vịnh Hạ Long không rác thải nhựa" và chuẩn phao HDPE.',
      'Tập đoàn TKV – Mô hình tái sử dụng nước thải mỏ phục vụ sản xuất và giảm bụi.',
    ],
  },
];
