import type { LocalContextConfig, QuizQuestion } from '../types/journey';

export function buildQuizQuestions(localContext: LocalContextConfig): QuizQuestion[] {
  return [
    {
      id: 'q1-water-role-forest',
      topicNumber: 1,
      topicLabel: 'Vai trò nguồn nước · Thủy văn Quảng Ninh',
      question:
        'Vì sao dù Quảng Ninh có lượng mưa mùa hạ lớn và đường bờ biển dài, một số địa phương miền núi và xã đảo vẫn đối mặt nguy cơ thiếu nước ngọt vào mùa khô?',
      options: [
        'Vì nước biển tự động làm bay hơi toàn bộ lượng nước mưa trên đất liền.',
        'Vì sông ngòi Quảng Ninh ngắn và dốc nên nước mưa thoát ra biển rất nhanh; nếu thảm rừng đầu nguồn và hồ chứa (Yên Lập, Cao Vân) không giữ kịp, dòng chảy kiệt mạnh vào mùa khô.',
        'Vì khu vực vịnh Hạ Long không tiếp nhận nước mưa từ đất liền.',
        'Vì nước ngọt trong các hồ chứa chỉ phục vụ du lịch, không dùng cho sinh hoạt.',
      ],
      correctIndex: 1,
      explanation:
        'Sông ngòi trên địa bàn như Ba Chẽ, Tiên Yên, Đá Bạc, Mông Dương có đặc thù lòng hẹp, ngắn và độ dốc lớn. Rừng phòng hộ đầu nguồn kết hợp hồ chứa chiến lược giữ vai trò điều tiết lượng mưa mùa hạ cho suốt mùa khô tháng 11–4.',
      commonMisconception:
        'Nhiều người lầm tưởng thành phố nhiều mưa và gần biển sẽ không bao giờ thiếu nước ngọt, bỏ qua đặc điểm địa hình thoát nước cực nhanh.',
      source: 'Quy hoạch tài nguyên nước & Đặc điểm thủy văn Thành phố Quảng Ninh.',
    },
    {
      id: 'q2-water-role-mangrove',
      topicNumber: 2,
      topicLabel: 'Vai trò nguồn nước · Rừng ngập mặn',
      question:
        'Hệ sinh thái rừng ngập mặn tại Đồng Rui (Tiên Yên), Quảng Yên hay Đầm Hà đóng vai trò trực tiếp nào đối với chất lượng nước vịnh?',
      options: [
        'Tăng tốc độ dòng chảy bùn đất ra giữa vịnh càng nhanh càng tốt.',
        'Hoạt động như bộ lọc sinh học tự nhiên: giữ bùn mịn, hấp thụ bớt đạm – lân dư thừa và bảo vệ bãi giống thủy sản ven bờ.',
        'Làm tăng độ mặn tuyệt đối của các cửa sông để ngăn nước ngọt.',
        'Chỉ có giá trị lấy gỗ, không liên quan đến chất lượng nước biển.',
      ],
      correctIndex: 1,
      explanation:
        'Bộ rễ cây trang, đước, vẹt làm chậm dòng chảy cửa sông để phù sa lắng xuống, đồng thời hệ vi sinh vật vùng triều chuyển hóa bớt chất hữu cơ và dinh dưỡng trước khi nước hòa vào vịnh.',
      commonMisconception:
        'San lấp bãi triều ngập mặn chỉ làm mất cây xanh trên bờ, thực tế còn làm mất “trạm lọc” tự nhiên bảo vệ vùng nuôi hàu, ngán phía ngoài.',
      source: 'Nghiên cứu dịch vụ hệ sinh thái rừng ngập mặn Đồng Rui, Quảng Ninh.',
    },
    {
      id: 'q3-quangninh-monitoring',
      topicNumber: 3,
      topicLabel: 'Thực trạng Quảng Ninh · Nước thải đô thị dốc',
      isLocalEditable: true,
      question: `Tại khu vực đô thị bám sườn đồi như ${localContext.locationName} (${localContext.waterBodyName}), tình huống nào dễ gây suy giảm chất lượng nước ven bờ đột ngột nhất?`,
      options: [
        'Mưa lớn kéo dài làm quá tải hệ thống cống chung trên sườn đồi, cuốn dầu mỡ, nước thải sinh hoạt và rác nhựa tràn qua cửa xả ra sát mép vịnh.',
        'Thủy triều lên xuống bình thường vào những ngày nắng nhẹ không mưa.',
        'Các trạm quan trắc tự động đo nhiệt độ nước mặt vịnh.',
        'Tàu thuyền neo đậu đúng nơi quy định và bơm nước thải lên bờ xử lý.',
      ],
      correctIndex: 0,
      explanation:
        'Ở các phường bám đồi dốc sát biển (Hòn Gai, Bãi Cháy, Cẩm Phả), quãng đường từ khu dân cư xuống mặt vịnh rất ngắn. Khi mưa lớn làm cống thoát nước chung quá tải, chất hữu cơ, dầu mỡ và rác nhựa đổ thẳng ra dải nước ven bờ.',
      commonMisconception:
        'Nhiều người cho rằng nước mưa sẽ “rửa sạch” phố phường, nhưng thực chất dòng chảy đầu cơn mưa cuốn theo lượng chất bẩn tích tụ lớn nhất ra vịnh.',
      source: 'Báo cáo Hiện trạng môi trường Thành phố Quảng Ninh – Sở TN&MT Quảng Ninh.',
    },
    {
      id: 'q4-quangninh-foam',
      topicNumber: 4,
      topicLabel: 'Thực trạng Quảng Ninh · Phao xốp & HDPE',
      question:
        'Vì sao Thành phố Quảng Ninh kiên quyết chuyển đổi phao xốp trắng (EPS) trên các vùng nuôi biển Vân Đồn, Cẩm Phả, Hạ Long sang phao nhựa HDPE đạt chuẩn?',
      options: [
        'Vì phao xốp EPS quá nặng, dễ làm chìm lồng bè ngay khi mới thả.',
        'Vì phao xốp EPS giòn vỡ nhanh dưới nắng, sóng và gió mùa thành hàng triệu mảnh vi nhựa trôi dạt vào tùng, áng và tích tụ trong hải sản.',
        'Vì phao HDPE tự hòa tan hoàn toàn trong nước biển sau một mùa nuôi.',
        'Vì phao xốp EPS không thể nổi trên mặt nước mặn.',
      ],
      correctIndex: 1,
      explanation:
        'Phao xốp EPS giá rẻ nhưng lão hóa nhanh dưới tia UV và sóng biển, phát tán mảnh xốp li ti vào các hang hốc đá vôi, rừng ngập mặn và đường tiêu hóa của nhuyễn thể ăn lọc.',
      commonMisconception:
        'Thấy phao xốp vỡ trôi đi khỏi lồng bè không có nghĩa là chúng biến mất; chúng chỉ vỡ nhỏ hơn thành vi nhựa khó thu gom.',
      source: 'Đề án chuyển đổi vật liệu nổi thân thiện môi trường – Ban Quản lý Vịnh Hạ Long.',
    },
    {
      id: 'q5-quangninh-mining',
      topicNumber: 5,
      topicLabel: 'Thực trạng Quảng Ninh · Vùng mỏ & cảng biển',
      question:
        'Trong hoạt động khai thác than và vận tải cảng biển tại Quảng Ninh, rủi ro thủy văn nào đòi hỏi kiểm soát nghiêm ngặt nhất khi bước vào mùa mưa bão?',
      options: [
        'Nước mưa sạch làm tăng lượng oxy hòa tan trong hồ chứa.',
        'Dòng chảy mặt qua bãi thải đất đá cuốn theo bùn khoáng mịn, pH thấp giàu sắt – mangan xuống suối Lộ Phong, Mông Dương cùng nguy cơ váng dầu tại bến cảng.',
        'Đá vôi ngoài khơi vịnh Hạ Long tự tan hết trong một trận bão.',
        'Mực nước ngầm tăng lên khiến nước ngọt không cần qua xử lý nữa.',
      ],
      correctIndex: 1,
      explanation:
        'Dù ngành than đã chuyển mạnh sang hầm lò và xây trạm xử lý nước thải mỏ đạt quy chuẩn (QCVN), các trận mưa cực đoan vẫn tạo áp lực rửa trôi bùn mịn từ sườn bãi thải cao tầng và đòi hỏi kiểm soát chặt nước đáy tàu nhiễm dầu tại cảng Cái Lân, Cẩm Phả.',
      commonMisconception:
        'Nước thải mỏ chỉ cần “lắng cho trong mắt thường” là an toàn — thực tế vẫn cần điều chỉnh pH và tách kim loại như sắt, mangan theo quy chuẩn.',
      source: 'Báo cáo Hiện trạng môi trường Thành phố Quảng Ninh & QCVN nước thải công nghiệp.',
    },
    {
      id: 'q6-eutrophication',
      topicNumber: 6,
      topicLabel: 'Nguyên nhân & Hệ quả · Phú dưỡng vùng kín',
      question:
        'Khi nước thải giàu nitơ, phốt pho chảy vào một vụng biển (tùng, áng) kín gió trên vịnh Hạ Long vào mùa hè, chuỗi phản ứng nào khiến cá và sinh vật đáy chết ngạt?',
      options: [
        'Tảo phù du sinh sôi ồ ạt (nở hoa), sau đó chết chìm xuống đáy và bị vi khuẩn phân hủy, hút cạn lượng oxy hòa tan (DO) trong nước.',
        'Nitơ và phốt pho biến thẳng thành đá vôi làm lấp đầy đáy vụng biển trong một đêm.',
        'Nước biển đóng băng ở tầng đáy khiến cá không thể bơi lên.',
        'Lượng muối biển tự động biến mất hoàn toàn khỏi vụng kín.',
      ],
      correctIndex: 0,
      explanation:
        'Hiện tượng phú dưỡng kích thích tảo phát triển quá mức, che ánh sáng tầng đáy; khi tảo tàn, quá trình phân hủy hiếu khí tiêu thụ mạnh oxy hòa tan khiến thủy sinh vật tầng đáy ngạt thở.',
      commonMisconception:
        'Thấy nước xanh rêu dày đặc nhiều người nhầm là “giàu dinh dưỡng tốt cho cá”, thực ra lại tiềm ẩn nguy cơ tụt giảm oxy hòa tan nghiêm trọng vào ban đêm và lúc tảo tàn.',
      source: 'Viện Tài nguyên và Môi trường Biển – Đánh giá rủi ro phú dưỡng vùng ven bờ.',
    },
    {
      id: 'q7-foodchain',
      topicNumber: 7,
      topicLabel: 'Nguyên nhân & Hệ quả · Chuỗi thức ăn & hải đảo',
      question:
        'Vì sao nhóm động vật hai mảnh vỏ như hàu Vân Đồn, ngán Quảng Yên lại đặc biệt nhạy cảm trước ô nhiễm vi nhựa và hóa chất ven bờ?',
      options: [
        'Vì chúng sống trên đỉnh núi cao nên chỉ uống nước mưa.',
        'Vì chúng là sinh vật ăn lọc, lọc hàng chục lít nước mỗi ngày nên dễ tích tụ vi nhựa và tạp chất hòa tan trong mô cơ thể rồi đi tiếp vào chuỗi thức ăn.',
        'Vì vỏ của chúng hút toàn bộ rác nhựa lớn ngoài khơi.',
        'Vì chúng có khả năng tự phân hủy hoàn toàn nhựa tổng hợp thành nước sạch.',
      ],
      correctIndex: 1,
      explanation:
        'Nhuyễn thể ăn lọc hấp thụ thức ăn bằng cách lọc dòng nước xung quanh. Khi nguồn nước ven bờ nhiễm vi nhựa hoặc vết kim loại nặng, chất ô nhiễm dễ tích lũy sinh học qua từng bậc dinh dưỡng.',
      commonMisconception:
        'Ô nhiễm ven bờ chỉ ảnh hưởng “ngư dân” mà không chạm tới người sống ở trung tâm đô thị — thực tế nguồn thực phẩm biển quay trở lại bữa ăn hằng ngày của toàn cộng đồng.',
      source: 'Tài liệu sinh thái biển & an toàn thực phẩm thủy sản vùng vịnh Bắc Bộ.',
    },
    {
      id: 'q8-solution-household',
      topicNumber: 8,
      topicLabel: 'Giải pháp · Hành động tại nguồn',
      question:
        'Một quán ăn hoặc hộ gia đình sống ở phường dốc ven biển Hạ Long có lượng dầu ăn thừa sau khi chế biến. Cách xử lý nào đúng nguyên tắc bảo vệ nguồn nước nhất?',
      options: [
        'Xả nước nóng thật mạnh để đẩy dầu mỡ trôi nhanh xuống cống thoát nước.',
        'Pha thêm nhiều nước rửa chén hóa chất đậm đặc rồi đổ thẳng xuống bồn rửa.',
        'Để nguội, lau sạch dầu bám bằng giấy và thu gom dầu thừa vào chai kín chuyển tới điểm tái chế, không đổ xuống đường ống thoát nước.',
        'Đổ ra rãnh nước mưa ngoài vỉa hè để nắng làm bốc hơi hết.',
      ],
      correctIndex: 2,
      explanation:
        'Dầu mỡ gặp nước lạnh trong đường ống sẽ đông kết gây tắc cống, buộc phải nạo vét tốn kém và tạo lớp màng ngăn trao đổi oxy khi thoát ra vịnh; thu gom riêng để tái chế nhiên liệu sinh học là giải pháp gốc.',
      commonMisconception:
        'Dùng nước nóng + nước rửa chén chỉ đẩy dầu mỡ đi khuất mắt tạm thời; khi xuống đường ống ngầm nguội đi, dầu vẫn kết mảng và mang theo thêm chất hoạt động bề mặt.',
      source: 'Hướng dẫn phân loại và giảm thải tại nguồn – Dự án BLUE TRACE.',
    },
    {
      id: 'q9-solution-youth',
      topicNumber: 9,
      topicLabel: 'Giải pháp · Vai trò học sinh & cộng đồng',
      question:
        'Trong bối cảnh Quảng Ninh chuyển đổi phát triển từ “nâu” sang “xanh”, tổ hợp hành động nào phù hợp và bền vững nhất đối với học sinh THPT?',
      options: [
        'Đợi khi có sự cố tràn dầu lớn ngoài vịnh mới bắt đầu tìm hiểu về môi trường nước.',
        'Giảm nhựa một lần bằng bình cá nhân, tiết kiệm nước sạch ở trường, giữ sạch rãnh thoát nước trước mùa mưa, góp sức bảo vệ rừng ngập mặn và phản ánh kịp thời điểm xả thải bất thường.',
        'Thu gom rác nhựa ven kè rồi tự đốt ngay tại bãi đá.',
        'Thả hóa chất khử mùi mạnh xuống các mương thoát nước quanh khu dân cư.',
      ],
      correctIndex: 1,
      explanation:
        'Kết hợp thay đổi thói quen tiêu dùng hằng ngày với hành động giữ sạch hệ thống thoát nước tại địa phương, bảo vệ lá chắn ngập mặn và giám sát cộng đồng minh bạch tạo nên tác động kép bền vững.',
      commonMisconception:
        'Hành động cá nhân quá nhỏ so với quy mô cả thành phố — thực tế tổng lượng rác nhựa, dầu mỡ và nước sinh hoạt từ hàng trăm nghìn hộ gia đình chính là một trong các nguồn áp lực lớn nhất lên dải nước ven bờ.',
      source: 'Đề án chuyển đổi mô hình phát triển từ “nâu” sang “xanh” Thành phố Quảng Ninh.',
    },
  ];
}
