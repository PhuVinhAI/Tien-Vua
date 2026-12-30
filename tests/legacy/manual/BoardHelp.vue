<script setup lang="ts">
import Cooldown from '../../../src/ui/Cooldown.vue'
</script>
<template>
  <p>
    <b>Chọn kín.</b>
    Hai người chốt riêng đội A và B, mở cùng lúc rồi mới bốc P/Q và gán màu sau vách. Trên một máy,
    che màn hình khi đổi người. Chủ trò cũng có thể nhập từng mã đội. Q chọn cầu P để mở màn.
  </p>
  <div class="hint">
    <b>Đẩy chính</b>
    <p>
      Dùng nút Đẩy chính để tính lệnh mới. Ghi xong đợt chiêu trước khi đẩy. Nếu quân nhận lệnh chưa
      trở lại cầu, chỉ được chọn màu của phe đối diện quân đó. Khi cú chính làm quân rơi, lượt kế
      chỉ chọn màu phe đối diện quân rơi, kể cả sau Hộ Giá. Hai bên xử lý đợt chiêu rồi nhường liên
      tiếp trước khi đẩy hoặc sang lượt.
    </p>
  </div>
  <div>
    <b>Ghi vị trí và Lực</b>
    <p>
      Chạm ô 0–4 hoặc Vực để ghi kết quả kỹ năng. Chạm đèn để đặt lượng Lực đang có, chạm đèn sáng
      cuối để tắt nó. Nhập cả hai mốc khi đèn tắt rồi sáng lại. Khi tăng ô bằng chiêu, chọn nguyên
      nhân trước khi chạm ô. Đẩy đơn dành cho đòn đẩy đúng một địch. Đẩy khác gồm đẩy nhiều địch và
      tự đẩy. Với đổi chỗ, chọn Đổi chỗ cho quân tăng ô. Quân giảm ô luôn tính là lùi.
    </p>
  </div>
  <div>
    <b>Bảng kín</b>
    <p>
      Chọn vai trong Ghép đội trước khi bắt đầu. P và Q chỉ gán màu cho phe mình. Chủ trò có thể ghi
      màu của cả hai phe nếu được báo riêng. Mỗi máy lưu một bản ghi riêng.
    </p>
    <p>
      Ghi ô và Lực của đối thủ theo màu. Khi đối thủ công khai số, chọn Lật số ở đúng màu rồi chạm
      ID vừa lật. Khi quân ẩn rơi xuống Vực, bàn tự hỏi ID. Các màu còn lại vẫn ẩn. Đổi vai trong
      Ghép đội chỉ áp dụng cho ván mới.
    </p>
  </div>
  <div>
    <b>Thân phận và chiêu</b>
    <p>
      Chọn Lật số khi bị ép lộ, khai Sân hoặc khai chiêu cần Lực. Nếu tướng có Lộ, bấm Khai chiêu để
      dùng L0 khi đến quyền trong đợt vừa lật. Vương Lệnh có nút riêng dưới đội hình. Chỉ dùng một
      lần trong lượt mình khi Vua còn ẩn. Ghi tay đích và hiệu ứng, giữ kín màu Vua. Quy Nguyên
      chính Vua hồi cả Vương Lệnh ngay trong lượt. Nếu chưa gán màu, xác nhận Vua ẩn trong bảng của
      mình để cố định đúng màu. Máy bên kia chỉ ghi lệnh thứ hai khi đối thủ công bố. QN tướng không
      hồi lệnh. Bàn tự trừ phí, đánh dấu và hồi chiêu đã dùng. Bàn kiểm tra thế cờ đã ghi. Hai người
      tự kiểm đích cụ thể, chiêu Chặn và lượt chen rồi ghi kết quả. Nếu bị chặn vẫn giữ phí. Vương
      Uy không thể bị Kháng Chỉ hoặc Chặn thường. Chỉ chiêu chuyên khắc chế được chen trước khi ghi
      hiệu ứng. Chọn Thực hiện Vương Uy khi không có chiêu chuyên chặn, ghi đủ kết quả rồi bấm Hoàn
      tất Vương Uy để tiếp tục.
    </p>
  </div>
  <div>
    <b>Thăng Vị</b>
    <p>
      Chọn phe đến lượt, chọn Thăng Vị, chọn màu Vua rồi xác nhận trên cây. Bàn ghi tự công khai
      Vua, tắt hết Lực, thay năm chiêu và cấp lại VU. Nhường quyền cho đối thủ, ghi tay hiệu ứng
      theo thẻ. Khi thực hiện Độc vương thiên hạ, ghi từng lần rơi trước khi bấm Hoàn tất để bàn tự
      hồi Ấn.
    </p>
    <b>Quy Nguyên (QN)</b>
    <p>
      Trong lượt mình, khi đến quyền, chọn Quy Nguyên dưới danh sách quân của phe mình. Chọn màu rồi
      xác nhận trả 1 Ấn. Có thể chọn cả tướng trong Vực hay đã trục xuất. Trước khi QN, giải quyết
      xong chiêu và Lực thưởng còn chờ.
    </p>
    <p>
      Đưa quân về gốc, tắt hết đèn của quân đó và che lại bảng số. Bàn ghi giữ nguyên số gắn với màu
      đã lộ, xóa dấu dùng chiêu của quân đó và đặt lại VU nếu đó là Vua. Lần lật sau dùng đúng số
      cũ. Đối thủ được quyền tiếp trong cùng đợt.
    </p>
    <p>
      Bàn ghi giữ dấu cú chính và lần lùi của quân khác sau QN. Ghi từng lần di chuyển theo đúng thứ
      tự. Khi một quân di chuyển tiếp, dấu vừa lùi của nó cập nhật theo lần mới nhất. Cú chính mở
      đợt sau và xóa các sự kiện trước đó.
    </p>
    <p>
      Chỉ khai khi điều kiện trên thẻ còn đúng. Hai bên tự kiểm tra đòn đẩy đơn cho Bám đuôi, thao
      tác đổi chỗ và các mục tiêu của chiêu Chặn. QN không làm mất quyền dùng sự kiện còn hợp lệ của
      quân khác.
    </p>
  </div>
  <p>
    Khi Thoái Vị, dấu VU nhánh chuyển về TV0. Nếu VU nhánh còn, có thể dùng VU gốc lần nữa dù mới
    khai trước TV. Vua cần 3 Lực và đúng thế. Nếu đã đủ Lực và đúng thế cho một nhánh, có thể chọn
    lại nhánh cũ hoặc nhánh khác ngay khi đến quyền trong lượt mình.
  </p>
  <p>
    Tự đẩy có thể mở Kề gót. Dẫn chấn cho phép ghép hàng muộn. Khi xét Tuyệt lộ, kiểm tra từng đoạn
    lùi lúc khai trước khi xét thắng thua.
  </p>
  <p>
    Ghi hòa khi cả hai đồng ý sau hành động hoặc khi một bên yêu cầu ở đầu lượt với cùng thế từ lần
    ba. Hoàn tất Lực thưởng trước khi chuyển giai đoạn.
  </p>
  <Cooldown />
  <p>
    Khi Vua rơi mà còn Ấn, Hộ Giá tự trừ 1 Ấn và đưa Vua về gốc. Vua đã Thăng Vị sẽ thoái vị về TV0
    và giữ nguyên Lực. Trong cả hai trường hợp, Vua vẫn lộ và giữ dấu đã dùng ở từng bậc, kể cả
    Vương Uy. Chỉ thua khi đã hết Ấn trước khi rơi. Ghi từng quân rơi theo vòng màu. Hoàn tác nếu
    ghi nhầm.
  </p>
</template>
