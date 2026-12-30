<script setup lang="ts">
import Icon from '../../ui/Icon.vue'
defineProps<{ online?: boolean }>()
</script>
<template>
  <div class="field-guide">
    <details name="duel-guide" open>
      <summary>
        <Icon name="target" />
        Đọc sân và chọn đích
        <Icon name="more" :size="16" />
      </summary>
      <div>
        <p>
          <b>Chạm tên để xem hồ sơ.</b>
          Chạm bảng tên ở đầu cầu, kể cả khi quân đang sáng. Đóng hồ sơ để tiếp tục chọn chiêu hoặc
          đích. Với quân địch chưa lộ, bạn chỉ thấy đội hình công khai.
        </p>
        <p>
          <b>Đọc lệnh ở đầu sân.</b>
          Xem lượt của phe nào, ai đang có quyền và lệnh đang trỏ vào đâu. Cầu nhận lệnh ghi phe và
          màu bằng chữ vàng, kể cả lúc mở bảng chiêu.
        </p>
        <p>
          <b>Chạm quân cờ hoặc mặt cầu để hành động.</b>
          Chiêu sáng có thể dùng ngay. Bên cạnh chiêu khóa có lý do ngắn. Chạm vào đó để xem đủ điều
          kiện.
        </p>
        <p>
          Chọn các cầu sáng theo số và vai trò. Chạm lại đích đã chọn sẽ giữ nguyên. Dùng Lùi đích
          để sửa hoặc Hủy để chọn lại chiêu. Dấu ngắm vàng dự báo ô đến. Đọc chi phí rồi xác nhận
          dưới sân.
        </p>
        <p>
          Nếu chỉ có một cách chọn đích, bàn sẽ đánh dấu sẵn. Bạn có thể hủy trước khi xác nhận.
          Chạm vào tên chiêu đang chờ dưới bàn để đọc hiệu ứng trước khi quyết định chặn hay cho
          qua. Quân đã Quy Nguyên được ẩn lại dù bạn vẫn nhớ tên.
        </p>
      </div>
    </details>
    <details name="duel-guide">
      <summary>
        <Icon name="duel" />
        Cú đẩy và quyền phản ứng
        <Icon name="more" :size="16" />
      </summary>
      <div>
        <p>
          P đi trước, Q chọn màu mở màn cho P. Mỗi lượt có một đợt chiêu trước và sau cú đẩy chính.
          Khi cả hai cùng nhường liên tiếp, đợt đó khép lại. Nếu chỉ có thể nhường hoặc để chiêu
          chạy, bàn tự chuyển quyền.
        </p>
        <p>
          Chạm ô +1, +2 hoặc Rơi để so ô đáp và lệnh kế trước khi đẩy. Dự báo chỉ xét cú đẩy này.
          Nút giữa Vực ghi Nhường quyền khi chỉ chuyển quyền. Đẩy chính khép đợt trước. Sang lượt
          khép đợt sau.
        </p>
        <p>
          Khi đến cú chính, nếu quân nhận lệnh không thể đẩy, chỉ chọn màu bên phe đối diện quân đó.
          Quy Nguyên kịp trước cú chính thì đẩy đúng quân đã về. Nếu cú chính làm quân rơi, lượt kế
          chọn màu bên kia, kể cả khi Vua được Hộ Giá.
        </p>
        <p>
          Khi đối thủ ra chiêu, xem đích bên cạnh tên chiêu dưới sân. Chạm tên để đọc hiệu ứng, rồi
          chọn Cho qua, Kháng Chỉ hoặc một chiêu Chặn đang sáng. Nếu tiêu Ấn cuối, lần tới Vua rơi
          sẽ thua nếu chưa có thêm Ấn. Chạm quân ở cầu cũ để dùng chiêu trong Vực, Tiễn tướng hoặc
          Quy Nguyên khi hợp lệ.
        </p>
        <p>
          Khi thế đầu lượt xuất hiện lần ba, bạn có thể chọn hòa hoặc tiếp tục.
          <span v-if="!online">Máy yêu cầu hòa ở lần bốn của chính thế đó.</span>
          <span v-else>
            Cả hai cùng chọn chơi tiếp để bỏ qua cửa hòa. Dừng xem chỉ dừng phát ở máy bạn.
          </span>
          Chỉ xét đầu lượt, không giới hạn combo.
        </p>
      </div>
    </details>
    <details name="duel-guide">
      <summary>
        <Icon name="king" />
        Vương Lệnh, Thăng Vị và Ấn
        <Icon name="more" :size="16" />
      </summary>
      <div>
        <p>
          Vương Lệnh miễn phí một lần trong lượt mình khi Vua còn ẩn trên cầu. Chọn trước hoặc sau
          cú chính. Chỉ đích được đánh dấu. Đối thủ có thể Kháng Chỉ, bạn vẫn mất lượt ra lệnh. Quy
          Nguyên chính Vua hồi Vương Lệnh ngay trong lượt, kể cả sau Kháng Chỉ. QN tướng không hồi
          lệnh.
        </p>
        <p>
          Chạm Vua rồi mở Thăng Vị. Chạm một huy hiệu để xem điều kiện và năm chiêu của nhánh. Dùng
          Đối chiếu để so chiêu cùng bậc. Bấm Thăng Vị thành tên Vua đã chọn để xác nhận ngay trên
          cây. Vua lộ, dùng hết Lực, giữ ô và Ấn. Đối thủ nhận quyền đáp.
        </p>
        <p>
          <b>Thoái vị.</b>
          Hộ Giá dùng 1 Ấn để cứu Vua rơi Vực. Vua đã Thăng Vị mất nhánh và trở về TV0. Cả hai dạng
          đều giữ nguyên Lực, về ô 0, vẫn lộ và giữ dấu chiêu đã dùng. Quy Nguyên giúp Vua ẩn lại,
          về 0 Lực và hồi cả Vương Lệnh lẫn Vương Uy.
        </p>
        <p>
          Vương Uy luôn có trong trận. Trong lượt của mình, Vua trên cầu cần đủ 3 Lực và đúng thế để
          khai. Vương Uy miễn Kháng Chỉ. Sau Thoái Vị, khi đến quyền trong lượt mình, có thể lên lại
          nhánh cũ hoặc đổi nhánh nếu đủ Lực và đúng thế. Mỗi lần Thăng Vị vẫn tiêu toàn bộ Lực.
          Quyền VU còn lại của nhánh chuyển về TV0 dù đã dùng VU gốc. Có thể dùng Vạn mã lần hai khi
          tái lập đủ thế và Lực. QN Vua cũng cấp lại VU gốc.
        </p>
        <p>
          Dấu đã ra lệnh của đối thủ chỉ ghi lịch sử. QN Vua ẩn không báo cho đối thủ biết lệnh vừa
          hồi.
        </p>
      </div>
    </details>
    <details name="duel-guide">
      <summary>
        <Icon name="bolt" />
        Khai chiêu và nối chuỗi
        <Icon name="more" :size="16" />
      </summary>
      <div>
        <p>
          Sân và Lộ đều ở L0. Khai Sân làm lộ tướng ngay cả khi bị chặn. Nếu có Lộ, chọn chiêu khi
          đến quyền trong chính đợt vừa lộ. Bị ép lộ hoặc khai L1–L3 trên cầu cũng mở cơ hội này.
          Không thể tự lật quân.
        </p>
        <p>
          Tuyệt lộ xét từng đoạn lùi lúc khai, kể cả sau đòn kết liễu. Tự đẩy mở Kề gót. Dẫn chấn có
          thể ghép hàng muộn nếu mốc bị đẩy chưa dịch chuyển thêm.
        </p>
      </div>
    </details>
    <details v-if="!online" name="duel-guide">
      <summary>
        <Icon name="decks" />
        Chọn đội và đấu tập
        <Icon name="more" :size="16" />
      </summary>
      <div>
        <p>
          <b>Chọn kín.</b>
          Máy chốt riêng trước khi xem đội bạn. Chốt bốn ID để mở cả hai đội cùng lúc, bốc thăm P/Q
          rồi gán màu riêng. P đi trước, Q chỉ màu của P. Đấu tập cho phép tự chọn đối thủ và phe.
        </p>
        <p>
          Ở Đấu tập, chọn đội có sẵn hoặc bấm Chọn từ Kho đội rồi chọn Cho máy dùng. Máy tự trộn
          màu, xét chiêu của bốn quân và tính lại sau mỗi lần bị chặn. Bạn có thể đấu với bản sao
          đội của mình. Cả hai cách chọn đều có mức Dễ, Vừa và Khó. Độ khó giữ nguyên suốt ván. Bắt
          đầu ván mới để chọn mức khác.
        </p>
        <p>
          Bạn có thể ghép 1 Vua và 3 tướng từ các bộ và pack chính thức. Quân tự thêm chưa có hiệu
          ứng tự động. Trận đấu lưu riêng trên trình duyệt này.
        </p>
      </div>
    </details>
    <details v-if="!online" name="duel-guide">
      <summary>
        <Icon name="eye" />
        Xem hai máy thi đấu
        <Icon name="more" :size="16" />
      </summary>
      <div>
        <p>
          <b>Máy đấu máy.</b>
          Chọn đội và độ khó cho mỗi máy. P đi trước, Q chỉ màu mở màn. Đổi phe để đảo thứ tự của
          hai đội. Mỗi bên tự trộn màu khi bắt đầu và khi tái đấu.
        </p>
        <p>
          Khán giả có thể xem cả tám quân hoặc chỉ xem thông tin công khai trong Tùy chọn trận. Máy
          vẫn chỉ biết đội mình, danh sách đối thủ và các thân phận đã lộ. Chạm quân để tra chiêu.
          Bấm Từng bước để xem từng nhịp, kể cả khi chuyển quyền. Hai máy chơi tiếp ở lần lặp thế
          thứ ba và hòa ở lần thứ tư.
        </p>
      </div>
    </details>
    <details name="duel-guide">
      <summary>
        <Icon name="history" />
        Xem lại và phím tắt
        <Icon name="more" :size="16" />
      </summary>
      <div>
        <p>
          <b>Xem lại.</b>
          Trong Diễn biến, chạm số lượt để xem từ đầu lượt. Muốn xem một nước, chọn lượt trong danh
          sách rồi chạm dòng ghi nước đó. Dùng mũi tên lùi, bước tới hoặc phát tiếp. Chạm × để về
          ván hiện tại. Nút loa cạnh tốc độ bật hoặc tắt âm.
        </p>
        <p>
          Trên máy tính, dùng phím 1–4 theo thứ tự Vàng, Xanh nhạt, Xanh dương, Hồng. Khi đã chọn
          cầu cho cú chính, phím 1 và 2 chọn số bước. Esc hủy chọn. Backspace lùi một đích.
        </p>
      </div>
    </details>
  </div>
</template>
