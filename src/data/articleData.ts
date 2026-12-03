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
    short: 'Chặng 02 · Vai trò môi trường',
  },
  {
    partNumber: 2,
    code: 'nguon-nuoc',
    title: 'Vai trò của nguồn nước',
    short: 'Chặng 03 · Vai trò nguồn nước',
  },
  {
    partNumber: 3,
    code: 'thuc-trang',
    title: 'Thực trạng nguồn nước TP. Quảng Ninh',
    short: 'Chặng 04 · Thực trạng TP. Quảng Ninh',
  },
  {
    partNumber: 4,
    code: 'hau-qua',
    title: 'Nguyên nhân và hệ quả',
    short: 'Chặng 05 · Nguyên nhân và hệ quả',
  },
  {
    partNumber: 5,
    code: 'giai-phap',
    title: 'Giải pháp bảo vệ nguồn nước',
    short: 'Chặng 06 · Giải pháp TP. Quảng Ninh',
  },
];

export const ARTICLES: Article[] = [
  {
    id: 'part-1-moi-truong',
    partNumber: 1,
    partCode: 'moi-truong',
    topicTitle: 'Vai trò của môi trường tại Quảng Ninh',
    title: 'Lá chắn tự nhiên từ rừng đầu nguồn đến vịnh biển Quảng Ninh',
    subtitle:
      'Tổng hợp ba vai trò cốt lõi và giới hạn chịu tải của hệ sinh thái đặc thù nối dãy Bình Liêu – Yên Tử xuống vịnh Hạ Long',
    summary:
      'Địa hình Quảng Ninh dốc hẹp nối trực tiếp 435.932 ha rừng (~55% che phủ) với >250 km bờ biển, 2.077 đảo và ~3.000 ha rừng ngập mặn Đồng Rui, giữ vai trò điều hòa khí hậu, sinh kế và tự làm sạch.',
    readTimeMinutes: 4,
    imageUrl: '/src/assets/images/qn_bai_tu_long_forest_1796219889944.jpg',
    imageCaption:
      'Hệ sinh thái rừng núi đá vôi, rừng ngập mặn Đồng Rui và đảo đá vịnh Bái Tử Long – Hạ Long tại Quảng Ninh.',
    keyMetrics: [
      {
        value: '~55%',
        label: 'Độ che phủ rừng',
        detail: 'Khoảng 435.932 ha quy hoạch 3 loại rừng, cao hơn bình quân cả nước.',
      },
      {
        value: '>250 km',
        label: 'Đường bờ biển & 2.077 đảo',
        detail: 'Gắn liền >40.000 ha bãi triều và >20.000 ha eo biển, vịnh.',
      },
      {
        value: '~3.000 ha',
        label: 'Rừng ngập mặn Đồng Rui',
        detail: 'Khu vực Tiên Yên – Hải Lạng chắn sóng bão và nuôi bãi giống thủy sản.',
      },
    ],
    sections: [
      {
        heading: '1. Địa hình dốc liên thông rừng đầu nguồn, đô thị và vịnh biển',
        paragraphs: [
          'Không nhiều địa phương ở Việt Nam có sự chuyển tiếp địa hình nhanh và trực diện như Quảng Ninh. Từ vùng núi cao Bình Liêu, Ba Chẽ, dãy Yên Tử – Đông Triều ở phía Tây và Tây Bắc, độ cao hạ xuống rất nhanh qua dải đô thị – công nghiệp Uông Bí, Hạ Long, Cẩm Phả rồi mở thẳng ra hơn 250 km đường bờ biển cùng 2.077 hòn đảo trên vịnh Hạ Long, vịnh Bái Tử Long, Vân Đồn và Cô Tô.',
          'Chính dải chuyển tiếp hẹp này khiến rừng, sông suối, đô thị và biển tại Quảng Ninh vận hành như một cơ thể thống nhất. Một thay đổi ở lớp đất rừng trên cao hay một miệng cống ven triền dốc không dừng lại ở phạm vi địa phương nhỏ mà truyền trực tiếp xuống vùng nước ven vịnh chỉ sau một cơn mưa lớn.',
        ],
        evidencePoints: [
          'Tốc độ liên thông nhanh: nước mưa từ sườn núi Yên Tử, Ba Chẽ hay Hoành Bồ chỉ mất vài giờ theo các khe suối ngắn dốc để đổ ra vịnh Cửa Lục và vùng ven bờ Cẩm Phả.',
          'Cấu trúc biển đảo dày đặc: bên cạnh 2.077 hòn đảo lớn nhỏ (chiếm hơn hai phần ba tổng số đảo cả nước), Quảng Ninh còn sở hữu >40.000 ha bãi triều và >20.000 ha eo biển, tùng áng kín sóng.',
        ],
      },
      {
        heading: '2. Bộ máy điều hòa khí hậu, chắn bão và lọc giữ trầm tích',
        paragraphs: [
          'Nhờ duy trì khoảng 435.932 ha rừng (tỷ lệ che phủ khoảng 55%, nổi bật tại Khu bảo tồn thiên nhiên Đồng Sơn – Kỳ Thượng và rừng quốc gia Yên Tử – Bái Tử Long), thảm thực vật đóng vai trò lá phổi hấp thụ bụi mịn từ khai thác than, nhiệt điện, xi măng, đồng thời hạ nhiệt cho các đô thị công nghiệp ven vịnh vào mùa hè.',
          'Ở tuyến tiếp giáp biển, hệ thống đảo đá vôi dày đặc kết hợp cùng các vạt rừng ngập mặn tại Đồng Rui (Tiên Yên – Hải Lạng, gần 3.000 ha), Đầm Hà và Quảng Yên tạo thành bức tường kép giúp triệt tiêu năng lượng sóng bão, ngăn triều cường, hạn chế xâm nhập mặn và giữ lại bùn đất trước khi dòng chảy trôi ra làm đục vùng san hô ngoài khơi.',
        ],
        evidencePoints: [
          'Lá chắn trên cao (~55% che phủ): tán rừng nhiều tầng và lớp thảm mục thấm giữ nước mưa, làm chậm lũ quét trên địa hình dốc và bổ cập nguồn nước ngầm ổn định cho mùa khô.',
          'Lá chắn ven triều (~3.000 ha Đồng Rui): bộ rễ chằng chịt của cây trang, đước, vẹt làm chậm dòng chảy cửa sông Tiên Yên – Ba Chẽ, giảm xói lở đê biển trước gió bão Đông Bắc.',
        ],
      },
      {
        heading: '3. Sinh kế bền vững và giới hạn tự làm sạch của vịnh kín',
        paragraphs: [
          'Quảng Ninh giàu tài nguyên khoáng sản như than đá ở Hạ Long – Cẩm Phả – Đông Triều, đá vôi và đất sét, nhưng đây đều là nguồn tài nguyên không tái tạo và sẽ cạn dần. Trụ cột nuôi sống hàng chục vạn hộ dân lâu dài chính là tài nguyên tái tạo từ rừng, đất ven sông, hơn 40.000 ha bãi triều và không gian Di sản Thế giới Vịnh Hạ Long.',
          'Theo quy định về sức tải môi trường trong Luật Bảo vệ môi trường (72/2020/QH14), rừng ngập mặn và hệ vi sinh vật bùn đáy tại vịnh Cửa Lục – Quảng Yên có thể phân hủy tự nhiên một lượng chất hữu cơ, đạm và lân nhất định. Tuy nhiên, tại các vụng biển hẹp ít trao đổi thủy triều, cơ chế tự làm sạch này sẽ nhanh chóng quá tải nếu rác nhựa, dầu mỡ và bùn hữu cơ dồn xuống vượt ngưỡng.',
        ],
        evidencePoints: [
          'Vườn ươm thủy sản tự nhiên: bãi triều và rừng ngập mặn là nơi sinh sản, trú ngụ của nhiều loài đặc sản có giá trị kinh tế cao như cua biển, sá sùng, ngán, sò huyết và cá song giống.',
          'Ngưỡng chịu tải (Luật BVMT 72/2020/QH14): bảo vệ môi trường đất – rừng – nước không chỉ vì thiên nhiên mà để giữ vững thương hiệu du lịch xanh và an toàn cho chính ngành thủy sản bản địa.',
        ],
        highlight:
          'Rừng đầu nguồn Tây Bắc và đai ngập mặn ven vịnh là hai lớp lọc sống còn quyết định trực tiếp độ trong xanh của biển Quảng Ninh.',
      },
    ],
    references: [
      'Cổng TTĐT Thành phố Quảng Ninh – Số liệu địa lý tự nhiên, 435.932 ha rừng (~55%) và 2.077 đảo.',
      'Luật Bảo vệ môi trường (72/2020/QH14) – Quy định sức tải và khả năng tự làm sạch môi trường.',
      'Nghiên cứu hệ sinh thái gần 3.000 ha rừng ngập mặn Đồng Rui (Tiên Yên, Quảng Ninh).',
    ],
  },
  {
    id: 'part-2-nguon-nuoc',
    partNumber: 2,
    partCode: 'nguon-nuoc',
    topicTitle: 'Vai trò của nguồn nước tại Quảng Ninh',
    title: 'Từ hồ Yên Lập đến vịnh Hạ Long: Giữ nước vùng sông ngắn dốc',
    subtitle:
      'Tổng hợp đặc điểm thủy văn >8 tỷ m³/năm nhưng lệch mùa mưa – khô, vai trò mạng lưới 180–190 hồ chứa và vùng nước lợ nuôi biển Quảng Ninh',
    summary:
      'Quảng Ninh có 60–70 sông suối ngắn dốc đổ 70–80% nước vào tháng 5–9, nên phải dựa vào 180–190 hồ chứa (lớn nhất là hồ Yên Lập 127,5 triệu m³) và >20.000 ha eo biển nuôi thủy sản.',
    readTimeMinutes: 4,
    imageUrl: '/src/assets/images/qn_yen_lap_reservoir_1796219892011.jpg',
    imageCaption:
      'Hồ Yên Lập – hồ chứa nước ngọt chiến lược được bao bọc bởi rừng phòng hộ tại Quảng Ninh.',
    keyMetrics: [
      {
        value: '>8 tỷ m³/năm',
        label: '60–70 sông suối ngắn dốc',
        detail: 'Sông Ba Chẽ, Tiên Yên, Đá Bạc, Mông Dương, Ka Long thoát nước nhanh ra biển.',
      },
      {
        value: '70–80%',
        label: 'Dòng chảy dồn tháng 5–9',
        detail: 'Mùa khô tháng 10–4 chỉ còn khoảng 20–25% tổng lượng nước cả năm.',
      },
      {
        value: '127,5 triệu m³',
        label: 'Hồ Yên Lập (12,5 km²)',
        detail: 'Đầu tàu trong mạng lưới ~180–190 hồ chứa, tưới 8.300–10.000 ha nông nghiệp.',
      },
    ],
    sections: [
      {
        heading: '1. Đặc thù 60–70 sông ngắn dốc và bài toán lệch pha hai mùa',
        paragraphs: [
          'Tổng lượng nước mặt sản sinh nội địa của Thành phố Quảng Ninh đạt trên 8 tỷ m³/năm – một con số khá dồi dào nếu chỉ nhìn trên tổng lượng. Tuy nhiên, phần lớn trong số 60–70 sông suối như sông Ba Chẽ, Tiên Yên, Đá Bạc, Mông Dương hay Ka Long đều có chiều dài ngắn, lòng hẹp và độ dốc lớn, khiến nước mưa vừa rơi xuống đã chảy tuột ra Vịnh Bắc Bộ.',
          'Sự phân bố mưa không đều trong năm càng làm bài toán giữ nước trở nên căng thẳng. Khoảng 70–80% lượng dòng chảy dồn vào 5 tháng mùa mưa (từ tháng 5 đến tháng 9), dễ gây ngập úng và lũ ống cục bộ; ngược lại, 7 tháng mùa khô (từ tháng 10 đến tháng 4 năm sau) chỉ còn 20–25% lượng nước, khiến nhiều khe suối cạn trơ đá và nước mặn theo thủy triều lấn sâu vào các cửa sông.',
        ],
        evidencePoints: [
          'Mất cân đối mùa vụ: tổng lượng nước >8 tỷ m³/năm nhưng khó giữ lại tự nhiên do thiếu các đồng bằng trũng rộng để tích nước như vùng châu thổ sông Hồng.',
          'Vùng đảo và đá vôi nhạy cảm: các đảo Cô Tô, Quan Lạn, Minh Châu cùng nhiều khu vực đá vôi karst hoàn toàn phụ thuộc vào hồ chứa nhỏ và mạch nước ngầm nông, rất dễ tụt mực hoặc nhiễm mặn khi tốc độ bê tông hóa tăng nhanh.',
        ],
      },
      {
        heading: '2. Mạng lưới 180–190 hồ chứa nước ngọt – xương sống cấp nước toàn thành phố',
        paragraphs: [
          'Để không bị “khát nước” ngay bên bờ hàng tỷ mét khối nước mưa mùa hạ, Thành phố Quảng Ninh đã đầu tư xây dựng hệ thống 180–190 hồ chứa lớn nhỏ rải dọc từ Đông Triều tới Hải Hà – Móng Cái. Đây vừa là kho tích trữ nước ngọt cho sinh hoạt đô thị, sản xuất công nghiệp, tưới tiêu nông nghiệp, vừa cắt đỉnh lũ cho vùng hạ lưu vào mùa mưa bão.',
          'Đứng đầu mạng lưới này là hồ Yên Lập với mặt nước rộng khoảng 12,5 km², dung tích thiết kế 127–127,5 triệu m³ (tối đa tới 130 triệu m³), nằm trong lưu vực rộng 182 km² có hơn 138 km² rừng phòng hộ che chở. Bên cạnh đó, hồ Cao Vân, hồ Khe Chè (Đông Triều) và hồ Chúc Bài Sơn (Hải Hà) giữ vai trò mạch máu cấp nước cho Hạ Long, Cẩm Phả, Uông Bí, Quảng Yên và các khu công nghiệp trọng điểm.',
        ],
        evidencePoints: [
          'Hồ Yên Lập (127,5 triệu m³): trực tiếp tưới tiêu ổn định cho 8.300–10.000 ha đất canh tác vùng Quảng Yên – Uông Bí và cấp nước thô cho nhiều nhà máy nước đô thị trung tâm.',
          'Mối liên hệ rừng – hồ: chỉ cần thảm rừng phòng hộ quanh lưu vực 182 km² bị thu hẹp, bùn đất sẽ bồi lắng nhanh lòng hồ và làm suy giảm dung tích trữ nước thực tế qua từng năm.',
        ],
      },
      {
        heading: '3. Vùng nước lợ nuôi biển, giá trị Di sản và vòng tuần hoàn sức khỏe',
        paragraphs: [
          'Khi chảy ra đến cửa sông Bạch Đằng, Diễn Vọng, Tiên Yên, nguồn nước ngọt không mất đi vô ích mà hòa trộn với nước mặn Biển Đông, tạo nên dải nước lợ giàu phù sa và khoáng chất trải dài qua >20.000 ha eo biển vịnh cùng >40.000 ha bãi triều. Độ mặn ổn định và làn nước trong sạch chính là nền tảng nuôi sống hàu Thái Bình Dương ở Vân Đồn – Quảng Yên, sá sùng ở Quan Lạn – Minh Châu, ngán, tu hài, ghẹ xanh và gìn giữ sắc xanh ngọc của Vịnh Hạ Long.',
          'Theo Tổ chức Y tế Thế giới (WHO), khoảng 2/3 trọng lượng cơ thể người là nước và mọi hoạt động trao đổi chất đều cần nước sạch. Tại các đô thị dốc ven vịnh của Quảng Ninh, nguồn nước từ hồ Yên Lập hay hồ Cao Vân sau khi đi qua vòi nước từng gia đình lại chảy theo cống dốc xuống vịnh Cửa Lục – Hòn Gai, khép kín một vòng tuần hoàn gắn chặt sức khỏe cộng đồng với độ sạch của hải sản trên mâm cơm.',
        ],
        evidencePoints: [
          'Kinh tế biển xanh: thủy sản vùng nước lợ – mặn và du lịch tham quan Vịnh Hạ Long đều phụ thuộc trực tiếp vào độ trong, độ mặn và hàm lượng oxy hòa tan của nguồn nước.',
          'Vòng lặp gần giữa vòi nước và biển: giữ sạch dòng nước thải sinh hoạt ngay trong nhà ở Hạ Long, Cẩm Phả chính là bảo vệ nguồn hải sản cho chính người dân địa phương.',
        ],
        highlight:
          'Nếu không có rừng phòng hộ và 180–190 hồ chứa giữ lại dòng chảy mùa mưa, Quảng Ninh sẽ đối mặt thiếu nước ngọt ngay trong mùa khô.',
      },
    ],
    references: [
      'Cổng TTĐT Thành phố Quảng Ninh – Số liệu >8 tỷ m³/năm, phân mùa 70–80% và 180–190 hồ chứa.',
      'Thông số thủy lợi hồ Yên Lập (127,5 triệu m³, lưu vực 182 km², tưới 8.300–10.000 ha).',
      'Tổ chức Y tế Thế giới (WHO) – Tài liệu nước sạch, vệ sinh môi trường và sức khỏe cộng đồng.',
    ],
  },
  {
    id: 'part-3-thuc-trang',
    partNumber: 3,
    partCode: 'thuc-trang',
    topicTitle: 'Thực trạng hiện nay tại Quảng Ninh',
    title: 'Bốn nguồn áp lực chính lên môi trường nước Quảng Ninh',
    subtitle:
      'Tổng hợp thực tế và số liệu quản lý tại dải đô thị ven vịnh, vùng mỏ TKV, vùng nuôi biển phao HDPE và nông nghiệp ven sông',
    summary:
      'Thực trạng nổi bật gồm: cống chung đô thị dốc tràn sau mưa, 120–150 triệu m³/năm nước mỏ TKV xử lý tập trung nhưng còn rủi ro mưa bão, chiến dịch thay phao xốp EPS sang HDPE và dòng chảy nông nghiệp.',
    readTimeMinutes: 4,
    imageUrl: '/src/assets/images/qn_ha_long_water_pressure_1796219891484.jpg',
    imageCaption:
      'Nước mưa đô thị dốc và rác nhựa sinh hoạt theo miệng cống chảy thẳng ra sát mép vịnh Hạ Long – Cẩm Phả.',
    keyMetrics: [
      {
        value: '120–150 triệu m³',
        label: 'Nước mỏ TKV xử lý/năm',
        detail: 'Hàng chục trạm xử lý trung hòa pH thấp, tách sắt và mangan đạt QCVN.',
      },
      {
        value: 'Hàng triệu quả',
        label: 'Thay phao xốp EPS → HDPE',
        detail: 'Quảng Ninh tiên phong ban hành quy chuẩn địa phương, xử lý xốp tại lò xi măng & tái chế.',
      },
      {
        value: '4 nhóm áp lực',
        label: 'Đô thị · Mỏ & Cảng · Nhựa · Nông nghiệp',
        detail: 'Tác động dày đặc nhất ở dải ven bờ Hạ Long, Cẩm Phả, Vân Đồn và Quảng Yên.',
      },
    ],
    sections: [
      {
        heading: '1. Nước thải đô thị bám dốc và kiểm soát vùng mỏ – cảng biển',
        paragraphs: [
          'Chuỗi đô thị phát triển nhanh gồm Đông Triều, Uông Bí, Hạ Long, Cẩm Phả và Móng Cái đều nằm kề sát sông và vịnh biển. Dù thành phố đã đầu tư nhiều nhà máy xử lý nước thải tập trung gắn với định hướng của Nghị quyết 10-NQ/TU, tại các khu dân cư hình thành sớm trên triền dốc Hòn Gai, Bãi Cháy và Cẩm Phả vẫn còn tồn tại hệ thống cống đi chung nước mưa và nước thải sinh hoạt.',
          'Mỗi khi mưa lớn trút xuống địa hình dốc, lưu lượng vượt công suất trạm bơm khiến nước mưa cuốn theo dầu mỡ nhà bếp, chất tẩy rửa chứa phốt phát, vi sinh và rác nhựa từ mặt đường tràn qua miệng cống đường bao biển Trần Quốc Nghiễn hoặc đổ vào vịnh Cửa Lục. Ở nhóm công nghiệp, Công ty Môi trường TKV vận hành hàng chục trạm xử lý 120–150 triệu m³ nước thải mỏ mỗi năm (trung hòa axit, tách sắt và mangan đạt chuẩn QCVN), song mưa bão kéo dài vẫn tiềm ẩn nguy cơ cuốn bùn khoáng từ bãi thải vào suối Lộ Phong, sông Mông Dương cùng rủi ro nước đáy tàu nhiễm dầu tại cảng Cái Lân, Cẩm Phả.',
        ],
        evidencePoints: [
          'Đô thị bám dốc (Nghị quyết 10-NQ/TU): quãng đường từ bồn rửa bát hộ gia đình xuống mép vịnh rất ngắn, nên nước thải chưa tách triệt để lập tức tạo vệt đục ở cửa xả khi có mưa giông.',
          'Vùng than & cảng biển: khối lượng 120–150 triệu m³/năm nước thải mỏ đã được kiểm soát tốt hơn trước nhiều lần, nhưng vẫn đòi hỏi trực canh nghiêm ngặt tại các khe suối đầu nguồn mùa mưa bão.',
        ],
      },
      {
        heading: '2. Chiến dịch thay phao xốp EPS sang HDPE và tồn lưu rác nhựa ven bờ',
        paragraphs: [
          'Trong nhiều năm trước đây, hàng nghìn hộ nuôi hàu, nuôi cá lồng trên vịnh Vân Đồn, Cẩm Phả và Hạ Long sử dụng hàng triệu quả phao xốp trắng (EPS) vì giá rẻ. Dưới nắng gắt, sóng gió và hà bám, xốp nhanh chóng mục nát rồi vỡ vụn thành hàng tỷ hạt li ti trôi dạt vào khe đá vôi và bãi cát du lịch.',
          'Quảng Ninh đã trở thành địa phương tiên phong trên cả nước ban hành quy chuẩn kỹ thuật địa phương về vật liệu nổi, tổ chức tháo dỡ và chuyển đổi đồng loạt sang phao nhựa HDPE bền bỉ, đưa phao xốp thải vào lò nung xi măng thu hồi nhiệt hoặc dây chuyền tái chế. Tuy vậy, khối lượng mảnh xốp cũ mắc kẹt lâu năm trong các hang hốc cùng chai nhựa, túi ni-lông dùng một lần từ sinh hoạt và du lịch vẫn là thách thức cần thu gom liên tục.',
        ],
        evidencePoints: [
          'Quy chuẩn địa phương về phao HDPE: giải quyết tận gốc nguồn phát sinh phao xốp mới trên các vùng nuôi trọng điểm tại Vân Đồn, Hạ Long, Cẩm Phả.',
          'Tồn lưu vi xốp & nhựa một lần: mảnh xốp vụn cũ còn sót ở vùng triều khuất gió đòi hỏi nhiều đợt ra quân làm sạch bờ vịnh dài hơi.',
        ],
      },
      {
        heading: '3. Dòng chảy nông nghiệp ven sông và sự thu hẹp của bãi triều tự nhiên',
        paragraphs: [
          'Tại các vùng thâm canh lúa, rau màu và thủy sản ven sông thuộc Đông Triều, Quảng Yên, Tiên Yên và Đầm Hà, lượng phân bón hóa học dư thừa chứa đạm, lân cùng thuốc bảo vệ thực vật khó tránh khỏi bị nước tưới và nước mưa rửa trôi theo hệ thống kênh mương ra cửa sông. Nước thải giàu bùn hữu cơ từ các đầm nuôi tôm thâm canh xả ra khi thay nước cũng góp phần làm tăng độ đục và dinh dưỡng dư thừa ở vùng nước lợ.',
          'Đồng thời, quá trình đô thị hóa và san lấp mở rộng hạ tầng ven biển trong các giai đoạn trước đã làm thu hẹp một phần diện tích bãi triều và vùng đệm ngập nước tự nhiên. Khi diện tích “lá gan sinh học” ven bờ giảm xuống trong lúc lượng chất thải tăng lên, áp lực dồn lên môi trường nước Quảng Ninh càng rõ nét hơn.',
        ],
        evidencePoints: [
          'Nguồn thải diện rộng khó gom: nước chảy tràn từ ruộng đồng và ao đầm phân tán trên nhiều xã ven sông nên không thể chỉ xử lý bằng một nhà máy tập trung duy nhất.',
          'Tác động kép lên mép vịnh: phía đất liền dồn xuống qua cống dốc, suối mỏ và kênh mương, trong khi phía vịnh chịu áp lực từ hoạt động cảng biển và mật độ nuôi trồng dày.',
        ],
        highlight:
          'Vùng nước ven bờ Quảng Ninh hứng tác động kép: phía trên là cống dốc đô thị – bãi thải mỏ – kênh đồng ruộng, phía ngoài là cảng biển và khu nuôi thủy sản kín sóng.',
      },
    ],
    references: [
      'Báo cáo Hiện trạng môi trường Thành phố Quảng Ninh & Nghị quyết 10-NQ/TU.',
      'Số liệu TKV: 120–150 triệu m³/năm nước thải mỏ xử lý đạt QCVN (VnEconomy).',
      'Ban Quản lý Vịnh Hạ Long – Quy chuẩn chuyển đổi phao xốp EPS sang phao nhựa HDPE.',
    ],
  },
  {
    id: 'part-4-hau-qua',
    partNumber: 4,
    partCode: 'hau-qua',
    topicTitle: 'Nguyên nhân và hệ quả tại Quảng Ninh',
    title: 'Hệ quả dây chuyền từ cống thải, phú dưỡng tới hải sản và đảo xa',
    subtitle:
      'Tổng hợp bốn tác động trực tiếp khi nguồn nước Quảng Ninh quá tải: tụt oxy vùng kín, vi nhựa vào thực phẩm, khát nước mùa hạn và tổn hại Di sản',
    summary:
      'Nước thải dư đạm – lân gây tụt oxy hòa tan (DO) tại tùng áng kín vào tháng 7–8; nhuyễn thể lọc hàng chục lít/ngày tích tụ vi nhựa; độ đục tăng chi phí lọc và hồ trên đảo cạn vào mùa hạn El Nino.',
    readTimeMinutes: 4,
    imageUrl: '/src/assets/images/qn_coastal_impact_1796219893555.jpg',
    imageCaption:
      'Tảo nở hoa phú dưỡng cục bộ và mảnh phao xốp EPS vỡ trôi dạt tại vùng nuôi biển Vân Đồn – vịnh Hạ Long.',
    keyMetrics: [
      {
        value: 'Tụt DO đáy',
        label: 'Phú dưỡng tùng, áng kín',
        detail: 'Bùng phát tảo vào nắng nóng tháng 7–8 rồi phân hủy làm thiếu oxy cá, san hô.',
      },
      {
        value: 'Hàng chục L/ngày',
        label: 'Nhuyễn thể ăn lọc ven vịnh',
        detail: 'Hàu Vân Đồn, ngán Quảng Yên giữ lại mảnh vỡ xốp EPS và sợi vi nhựa.',
      },
      {
        value: 'Tăng chi phí kép',
        label: 'Lọc hồ cạn & chở nước đảo',
        detail: 'Mùa mưa đục tăng hóa chất keo tụ; mùa hạn El Nino thiếu nước tại Cô Tô, Quan Lạn.',
      },
    ],
    sections: [
      {
        heading: '1. Phú dưỡng vùng vịnh kín và hiện tượng tụt oxy hòa tan tầng đáy',
        paragraphs: [
          'Cấu trúc địa hình đặc trưng với hàng trăm tùng, áng kín gió nép sau các dãy đảo đá vôi trên vịnh Hạ Long và Bái Tử Long vừa tạo nên cảnh quan kỳ vĩ, vừa là điểm yếu về thủy động lực. Ở những vụng nước khuất sóng này, tốc độ luân chuyển và pha loãng nước với Biển Đông diễn ra chậm hơn rất nhiều so với vùng biển mở.',
          'Khi nguồn nitơ và phốt pho từ cống thải sinh hoạt, chất tẩy rửa và nước xả đầm nuôi dồn xuống gặp nền nhiệt nắng gắt tháng 7–8, tảo phù du sinh sôi bùng phát (phú dưỡng), nhuộm mặt nước thành màu xanh sẫm hoặc nâu đục. Chỉ vài ngày sau, lớp tảo chết chìm xuống đáy và bị vi khuẩn phân hủy, hút cạn oxy hòa tan (DO) khiến cá đáy, ghẹ, thảm cỏ biển và san hô non rơi vào tình trạng ngạt thở cấp tính.',
        ],
        evidencePoints: [
          'Cơ chế nghẹt thở cục bộ: vùng nước càng kín sóng thì mức độ tụt DO tầng đáy sau mỗi đợt nắng nóng kéo dài càng nghiêm trọng.',
          'Suy giảm đa dạng sinh học: cỏ biển và rạn san hô con bị bùn hữu cơ và thiếu oxy làm suy yếu, kéo giảm nguồn giống tự nhiên của toàn vịnh.',
        ],
      },
      {
        heading: '2. Vi nhựa và hóa chất đi vòng qua hải sản trở lại bữa ăn gia đình',
        paragraphs: [
          'Những mảnh vỡ phao xốp EPS cũ, sợi nhựa từ bao bì, dây thừng đứt hay vết dầu mỡ trôi nổi không đứng yên trên mặt nước mà bị sóng đánh nhỏ dần thành hạt vi nhựa kích thước micromet hoặc chìm lơ lửng trong cột nước tầng trung và tầng đáy.',
          'Các loài nhuyễn thể hai mảnh vỏ đặc sản của Quảng Ninh như hàu Vân Đồn, ngán Quảng Yên, ngao và vẹm vốn sinh trưởng bằng cơ chế ăn lọc, bơm qua cơ thể hàng chục lít nước biển mỗi ngày. Chúng vô tình giữ lại hạt vi nhựa, vi khuẩn và vết kim loại nặng trong mô mềm, từ đó truyền trực tiếp qua chuỗi thức ăn về mâm cơm người dân, làm gia tăng nguy cơ rối loạn tiêu hóa, tổn thương gan, thận và nội tiết nếu tích tụ lâu dài.',
        ],
        evidencePoints: [
          'Chuỗi tích tụ sinh học: nhuyễn thể lọc hàng chục lít nước/ngày nên hàm lượng hạt vi nhựa bên trong cơ thể thường cao hơn môi trường nước xung quanh.',
          'Vòng quay trực tiếp: rác thải nhựa xuất phát từ sinh hoạt ven bờ cuối cùng lại quay trở về bàn ăn qua chính những loài hải sản quen thuộc.',
        ],
      },
      {
        heading: '3. Gánh nặng nước sạch đảo xa, thiệt hại nuôi biển và uy tín Di sản',
        paragraphs: [
          'Ô nhiễm và suy thoái lưu vực còn đánh thẳng vào bài toán kinh tế và hạ tầng cấp nước của thành phố. Mưa bão cuốn bùn đất từ các sườn đồi trống làm độ đục tại hồ Yên Lập, hồ Cao Vân tăng vọt, buộc nhà máy nước tốn thêm chi phí hóa chất keo tụ và bảo trì màng lọc; ngược lại, trong các đợt hạn El Niño kéo dài, nhiều hồ nhỏ trên các đảo Cô Tô, Quan Lạn, Minh Châu, Bản Sen tụt xuống gần mực chết, phải huy động tàu xà lan chở nước ngọt từ đất liền ra với chi phí rất cao.',
          'Trên biển, chỉ một sự cố tảo độc nở hoa, váng dầu trôi hay dòng bùn khoáng đục ngầu sau bão cũng có thể gây chết hàng loạt lồng bè cá song, cá giò, đẩy hộ nuôi biển vào cảnh trắng tay. Về dài hạn, rác nhựa dạt bãi tắm và mùi hôi ở các cửa xả ven kè còn làm tổn hại trực tiếp hình ảnh điểm đến xanh của Di sản Thiên nhiên Thế giới Vịnh Hạ Long.',
        ],
        evidencePoints: [
          'Tác động kép tại hồ và đảo: mùa mưa tốn kém xử lý độ đục, mùa hạn El Niño thiếu nước nghiêm trọng ở Cô Tô, Quan Lạn, Minh Châu.',
          'Thiệt hại kinh tế trực tiếp: ảnh hưởng cả sinh kế hàng vạn hộ nuôi thủy sản lẫn nguồn thu du lịch – dịch vụ mũi nhọn của Thành phố Quảng Ninh.',
        ],
        highlight:
          'Túi ni-lông hay mảnh xốp vỡ ở mép vịnh không tự biến mất: nó đi qua con hàu, con cá để quay trở lại chính sức khỏe và sinh kế của cộng đồng.',
      },
    ],
    references: [
      'UNESCO World Heritage Centre – Báo cáo bảo tồn Di sản Thiên nhiên Thế giới Vịnh Hạ Long.',
      'Viện Tài nguyên và Môi trường Biển – Đánh giá hiện tượng phú dưỡng và vi nhựa ven bờ Bắc Bộ.',
      'Báo cáo phòng chống hạn hán, xâm nhập mặn và bảo đảm cấp nước vùng đảo Thành phố Quảng Ninh.',
    ],
  },
  {
    id: 'part-5-giai-phap',
    partNumber: 5,
    partCode: 'giai-phap',
    topicTitle: 'Giải pháp tại Quảng Ninh',
    title: 'Giải pháp bảo vệ nguồn nước từ hộ gia đình đến vịnh biển Quảng Ninh',
    subtitle:
      'Tổng hợp ba trụ cột hành động đo đếm được: chặn thải tại bếp – trường học, giữ lá chắn rừng – ngập mặn và kinh tế tuần hoàn TKV – HDPE',
    summary:
      'Áp dụng quy tắc 3 bước chặn dầu mỡ bếp và bỏ nhựa 1 lần ở trường học; giữ ~55% rừng + 138 km² lưu vực Yên Lập + ~3.000 ha Đồng Rui; tuần hoàn 120–150 triệu m³ nước mỏ TKV và 100% phao HDPE.',
    readTimeMinutes: 4,
    imageUrl: '/src/assets/images/qn_hdpe_conservation_1796219892717.jpg',
    imageCaption:
      'Nuôi biển bằng phao nhựa HDPE bền vững cùng vành đai rừng ngập mặn xanh trên vịnh Quảng Ninh.',
    keyMetrics: [
      {
        value: 'Quy tắc 3 bước',
        label: 'Chặn dầu thừa xuống cống',
        detail: 'Để nguội – lau chảo bằng giấy – gom vào chai kín tái chế.',
      },
      {
        value: 'Tuần hoàn TKV',
        label: 'Tái sử dụng 120–150 triệu m³',
        detail: 'Dùng nước mỏ sau xử lý để dập bụi đường mỏ, sàng tuyển và tưới cây bãi thải.',
      },
      {
        value: '100% HDPE',
        label: 'Phao nổi & tàu không nhựa',
        detail: 'Giữ chuẩn phao HDPE và cấm đồ nhựa 1 lần trên tàu tham quan Vịnh Hạ Long.',
      },
    ],
    sections: [
      {
        heading: '1. Kiểm soát tại nguồn ở hộ gia đình, trường học và hạ tầng đô thị dốc',
        paragraphs: [
          'Bởi khoảng cách từ bồn rửa bát tại các khu dân cư bám dốc Hòn Gai, Bãi Cháy, Cẩm Phả ra đến mép vịnh chỉ tính bằng trăm mét, chặn ô nhiễm ngay trước miệng cống gia đình là giải pháp mang lại hiệu quả nhanh nhất và ít tốn kém nhất. Mỗi hộ dân cần thực hiện kỷ luật 3 bước đối với dầu ăn thừa: chờ dầu nguội hẳn, dùng giấy lau sạch lớp váng trên chảo rồi gom phần dầu dư vào chai kín để chuyển tái chế, tuyệt đối không xả thẳng xuống đường ống gây tắc nghẽn và tạo váng dầu ngoài cửa xả.',
          'Song song đó, không vứt khăn ướt chứa sợi nhựa tổng hợp, băng vệ sinh, pin cũ hay thuốc hết hạn vào bồn cầu và cống thoát nước. Tại các trường học và khu phố ven biển, học sinh có thể hành động ngay bằng thói quen dùng bình nước cá nhân thay chai nhựa một lần, kiểm tra phát hiện sớm vòi nước rò rỉ, phân loại rác khô và tham gia khơi thông song chắn rác trên tuyến đường bao biển trước mỗi mùa mưa bão.',
        ],
        evidencePoints: [
          'Kỷ luật 3 bước tại bếp: ngăn dầu mỡ kết tủa bám lòng cống cũ và chặn lớp váng cản trao đổi oxy ngoài mép vịnh.',
          'Hành động học đường: mỗi lớp học bỏ cốc – chai nhựa dùng một lần sẽ cắt giảm hàng nghìn món rác nhựa có nguy cơ bị gió cuốn xuống vịnh.',
        ],
      },
      {
        heading: '2. Giữ vững lá chắn rừng 55%, lưu vực hồ chứa và 3.000 ha ngập mặn',
        paragraphs: [
          'Về mặt sinh thái lưu vực, bảo vệ ổn định khoảng 55% độ che phủ rừng (435.932 ha) là điều kiện tiên quyết để các con sông ngắn dốc giữ được nước sang mùa khô. Trọng tâm là siết chặt bảo vệ hơn 138 km² rừng phòng hộ trong lưu vực 182 km² của hồ Yên Lập cùng rừng đầu nguồn Ba Chẽ, Tiên Yên, Bình Liêu, hồ Cao Vân và hồ Chúc Bài Sơn, bảo đảm nguồn nước thô đầu vào sạch và ít bùn bồi lắng.',
          'Tại dải ven biển và đô thị, Quảng Ninh cần giữ nguyên vẹn gần 3.000 ha rừng ngập mặn Đồng Rui cùng các vạt ngập mặn Đầm Hà, Quảng Yên để tiếp tục lọc dinh dưỡng tự nhiên, đồng thời mở rộng các khoảng đất thấm nước, công viên hồ điều hòa và từng bước tách riêng đường cống thoát nước mưa khỏi cống nước thải sinh hoạt tại khu dân cư cũ.',
        ],
        evidencePoints: [
          'Bảo vệ vùng lõi hồ Yên Lập (>138 km² rừng phòng hộ): giảm xói mòn sườn dốc, giữ nước ngọt ổn định cho cả Hạ Long, Uông Bí, Quảng Yên.',
          'Giữ đai ngập mặn (~3.000 ha Đồng Rui): không lấn chiếm bãi triều chức năng để duy trì “bộ lọc kép” trước vịnh Hạ Long và Bái Tử Long.',
        ],
      },
      {
        heading: '3. Kinh tế tuần hoàn than – cảng – nuôi biển HDPE và giám sát cộng đồng',
        paragraphs: [
          'Trong lộ trình chuyển đổi mô hình tăng trưởng từ “nâu” sang “xanh”, Tập đoàn Công nghiệp Than – Khoáng sản Việt Nam (TKV) đẩy mạnh tuần hoàn nguồn nước mỏ đã qua xử lý (trong tổng số 120–150 triệu m³/năm) để phục vụ dập bụi đường vận tải, sàng tuyển than và tưới cây hoàn nguyên bãi thải thay cho việc hút nước ngọt mới. Tại các cảng Cái Lân, Cẩm Phả và Tuần Châu, 100% tàu vận tải phải nộp nước đáy tàu nhiễm dầu lên bờ xử lý, còn đội tàu du lịch Vịnh Hạ Long thực thi nghiêm quy định không rác thải nhựa dùng một lần.',
          'Trên vùng nuôi biển, cộng đồng ngư dân duy trì chuẩn 100% phao nhựa HDPE bền vững, điều tiết mật độ lồng bè đúng quy hoạch sức tải vịnh và tiếp tục vớt mảnh xốp cũ kẹt trong hang đá. Ở góc độ công dân số, mỗi học sinh và người dân khi phát hiện cửa cống xả nước đục bất thường hay váng dầu ven bờ có thể chụp ảnh ghi nhận rõ vị trí, thời điểm gửi về đường dây nóng môi trường địa phương để xử lý kịp thời.',
        ],
        evidencePoints: [
          'Tuần hoàn TKV & cảng xanh: tái sử dụng nước mỏ sau xử lý giảm áp lực lấy nước ngọt và khóa chặt nguồn dầu thải từ tàu biển.',
          'Giám sát công dân số: phản ánh kèm ảnh, tọa độ và thời gian giúp cơ quan chức năng xác minh nhanh các điểm xả thải nóng ven vịnh.',
        ],
        highlight:
          'Mỗi mét vuông rừng ngập mặn được giữ lại ở Tiên Yên – Quảng Yên và mỗi chai dầu thừa không đổ xuống bồn rửa đều giữ thêm một phần sắc xanh cho Vịnh Hạ Long.',
      },
    ],
    references: [
      'Đề án chuyển đổi mô hình phát triển từ “nâu” sang “xanh” Thành phố Quảng Ninh.',
      'Ban Quản lý Vịnh Hạ Long – Chương trình Vịnh Hạ Long không rác thải nhựa và chuẩn phao HDPE.',
      'Tập đoàn Công nghiệp Than – Khoáng sản Việt Nam (TKV) – Giải pháp xử lý và tái sử dụng nước thải mỏ.',
    ],
  },
];
