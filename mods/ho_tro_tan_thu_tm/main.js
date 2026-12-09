// Bản riêng (Tông vụ) sửa từ Hỗ Trợ Tân Thủ 4.6.3 của Mèo Lão Tổ: thêm khối tu_tong (Tự Tông Vụ), đổi id ho_tro_tan_thu_tm, tắt tự cập nhật (BAN_RIENG). tm2: Tự Tông Vụ không còn tự rút lui khi dừng chờ người chơi; nút Báo lỗi chạy lại. tm3: tự chọn lựa chọn may rủi khi tỉ lệ thành ≥ ngưỡng cài đặt. Game dự đoán thắng thì không bỏ chạy (máu dự đoán thấp mặc định không rút nữa); trận từ lựa chọn may rủi thắng được thì đánh luôn, thua thì chạy. Tự xếp kinh mạch khi có cách tốt hơn. Roll tư chất: thêm điều kiện tốc độ tu luyện tối thiểu, tông môn khởi đầu. Tự cơ duyên. Viền món đáng mua / đổi ở cửa hàng theo bộ giải kinh mạch. Ở tông ma đạo thì cho dùng đồ ma đạo. Mục Túi: đề xuất nộp / bán đồ không hợp đường tu, viền xám 🧹 ở Tàng Kinh Các / tiệm. Công tắc chung Dùng đồ ma đạo: tắt thì không gắn đồ ma khí, Tự tông vụ không mang đồ ma khí về sơn môn.
// Hỗ Trợ Tân Thủ 4.1 — Mèo Lão Tổ · Group Vạn Kiếp Tu Tiên. Chỉ đọc và gợi ý: không sửa chỉ số, không thêm bớt đồ, không khóa Tỉ thí.
// Cấu trúc: HTT_CORE = phần tính năng (chia khối /*@KHOI tên vN*/ … /*@HET tên*/, xem CLAUDE/BAN-DO-CODE.md).
// Cuối tệp là KHUNG (lõi bất biến): cập nhật online có chữ ký cả gói (ECDSA P-256), quay về bản trước, cứu hộ. Đọc CLAUDE/QUY-CHUAN.md trước khi sửa.
// Khóa ký nằm ở KHOA_KIN, đã khóa bằng mật khẩu chủ mod (không có mật khẩu thì vô dụng).
(function () {
  'use strict';
  const VA_ID = 'ho_tro_tan_thu_tm';
  const VER_GOC = '4.6.3'; const BAN_TM = 'tm4-1315';   /* tm3: nhãn bản, hiện ở thanh trạng thái cửa hàng để biết đang chạy bản nào */
  const KHOA_CONG = {"kty": "EC", "x": "JU1R4iW8oHUO-ggBXQeHrZqZ2QZVCs8wyBvQvj1ss3c", "y": "fVnx402aRFoGOcIpvJfEWJfC7WfqSETvaUQ_UgpWMgU", "crv": "P-256"};
  const KHOA_KIN = {"salt": "qbUC+EOix7k6nbEF/oXr2g==", "iv": "ZDjlHU1lviLtRlDi", "iter": 300000, "ct": "ZmrLHvKIAaM69OmRBgc+3/fA6erOK6H0+xw2p0SO7FQenl+0SGM0ynusI9v3bjFJC9w4cT6GgUOOAcLZc8DgyQbrnGjN3o9mzS6Xq7TvGvZBodzQnREQfkJBnYmcrZGPzCLnqHYHOqNFIQRztUFGku3AdlToaxHa1uU93D9VpGyDlyum5TeIcPOJz9KRD4Cjj35D874SsCImsg=="};
  // Chìa dự phòng (chỉ dùng để ký lệnh đổi chìa khi lộ / mất chìa chính). null = chưa đặt.
  const KHOA_DP = null;
  // ════════ LÕI MOD ════════
  function HTT_CORE(INFO) {
  'use strict';
/*@KHOI cau_hinh v1*/
  const ID = 'ho_tro_tan_thu_tm';
  const BAN_RIENG = true;   /* bản riêng (Tông vụ): không tự cập nhật từ bản gốc có chữ ký */
  const NAME = 'Hỗ Trợ Tân Thủ';
  const NAME_FULL = 'Hỗ Trợ Tân Thủ 4.6 · Tông vụ';
  const AUTHOR = 'Mèo Lão Tổ · Group Vạn Kiếp Tu Tiên';
  const VER = (INFO && INFO.goc) || '4.1.0';
  const ICON = 'data:image/webp;base64,UklGRmAUAABXRUJQVlA4IFQUAADwQwCdASpwAHAAPlkijEWjoiEeDlaoOAWEtgBOmUI/b9M/ID8nfkOpz9Z/rP6Y/tv7bfF3ji6F8jvmv/o/3/8j/mn/m/UT+kvYH/UD/ff4DrQfuD6hP2s/dT3g/+h6l/8F6gn9S/4PWO+gB5b/7w/CJ/bP+f+5/tUf+72AP//6gH//1DXcx+Z8B/x75n/Nf3Hz0MN/XvqHfMvwn/Q8ze/X5BahH49/SPNrgkaYeg1388A/WJyAv1p41bz72Av0B+xHuzf4f/y8x/6N/ov/X7hP85/uf/a9d32f/uF7Lv7YvDVXxC9rL5sRl6EHBE13viuYudbFE0N4jZRV12amIltGyC0SDSnrMNSwAEgmLySFtLeL31ABI9z/7lx8eN2ZcvD8BPsWbNwvuc/ucVC+ENPtiMdBqU78fhCUg4HGd2hdlmHms4K9kOsE/jYHaAUNqUEt63UbOdaU+zTN8ZfgZyqhR4H3tDmrPVR38TMIv9uLOvb3OMtKFt+dtyzCUalZ8ECn0JtzWTc6Danh38SEvgDTUJRxWbDmtKTTu6GTDx/UesfSE86H9kj7KDN3RUY4RC4G1VKyKOXzr+6YNwpRm+TQJzXtIxlpuJrQoH8WNs8QRSjXS8WK0Hms3kE0dR0T/o3/FPhCDD0xx6xckTgjqqPW67DDEfPN7/R9WwlGA6LAsdAlXsUP58b7bfiTEFyHMmQsN+0lHB6kBMynYpr3TkIMlj5wMP/oasAA2DdaXBmH+tWqGxuaxuHJwJ2y4H6nH5l1scdAf//wg78XV79L7njz/+fCs6TYmOPd5z82VN6Q4OAgmRaFS2hLOrOOfJLjYQeUXnB7Gh0y05z7V0RwPqQMT7p+3/devZOmI7lB3NLq3OP35AA7Rcb+SbByfvcr2IO2FrYtJNM0frpUjqZg0VvkqcDuysAP5G75SVdQGHGjnLX8rIYTYsujXON7ZuwHOtPqvzPf+hylKx+Nz6wx2R/Ge8O+G9vKVE5aJSFjTUUa2D9ruvNVWzx7NpFTVrmBddeHW1GC0NeGcWniyZcYw4gpLU6UdiF3gOQH3X0MErX6/ekfsxpj+CDNZ6t8j+Ys9BaHsTYo65lZlQOKFV7skM4j0V4dS38VlXHkzwV3bF/rwFBBq+oSIaIxuHsZoWKDjbJguX/8Pef8xnCkL5j7vAouEPHpoCMnI/Mnia/ZVDhPan/yod/W47aD+TebFd1vDV3AzGfJIxIZRSSrDWE4S1ff+Jmu8G0LhfgHvCFy5BYZ3ZqY1QA7RheyK5uZ65xqZOOUkutCgOI7z7KCFQMilf4lwy8T/vGzsj7i99PQD0hJweFDFSA/D/OtAyP/WWMff9YHIDizWcGhxkAkLUzFKhCzYaKZ6behe456+tEMSY+FeTFlbRsOcXuQHOdz7//ZyJUxWRlKqq/vycY3vwV/yFO/b+Bbx9hb0n5zpq5a5bJ2vVhb2lzJgTb4Scj0QvXARAzltg++Gy7flE+nGtOKKvUZeAkNd1mdFAyXiYgUAqZMS5vxKdFY+2L9vOMkrtOFxMmSEt4Kg77cUcelZGkQg7Z7Zmb3TmO49fsahKKUYYKc0YQFdfcW9K9ZVQQxIpfcuTPd9lvy+SbZDmpWGk4w+fs0ZU904nnkGrLASJJxDIWku5aZEU/uhpcaNz22w4/Y96NdkR6ymGRCg3mnL3GmSNsb3cX9dLA0c24PtxNI/WAoMUmbWbffb8IrQhodzrkoHyNydv/mZlMKycHmLOlu4zzuZzjFwpCLK64ehwnYeUoE27BtfENWt1dc1awkToojpSGR9S5ddAYR4LyppVEhGz+Pb5f0zu/f3hzCqPyREl3lJAHB/44GZRdxZ7+YOkY/oAO4hvN0c9HtwJOYKOqP7M0wUBTqi3TxYQR/0FfUPDMKnNCd/wexlhC/uvdhos+6LAECR6DsN6tLQsUcrGh7LTqYOQnE4fYSvr4UVlAawMXnsRA2Ox+T3YwRNdb8mT/lSJgItXIhZW8EE11Frt2IwoQhxUDRNNSiuf66LzYfkAZ2ype+8zsa7+XK4aGpCRSlkcK3mPgHwVep4zJwol7hm6G9KUBhd7OdwHb5zWuR+aAWIFjMG0/f50/9f6ytfT3Xsf+lk6cbBjw5LtzWC0lDl+VX1O6ul1KwR8gwQwQ3Ev/MG2G60xyH29MZai1h2hkILr/+pIt9B62/vkGZf7wCsrL5qDBXa1sCfWTErkk1EATA+ZMhXsr21CbaHqFQHs8WC1IsaQEOxuRJZBH4yqROpXs/9pReJS0i4fsKaD3ih4GO530bZKkcnArLilShW4KYGu1MbohRdcWidt7QAHNXjKtRX92ImxUtO2Dlu2FCWeckdm1Ci81rulj6r8qao3IxnMD400UrgJ1dYc4IBBlQkBtBkoxbwS8ltvGVX+7RaBl5mF1QMiKUQd3tOoAx0AMhLlpOXGHv/cMZ6LoKm7CUSVq9K+Cn29PQrHU9N97g3SBsTS9abtzY7NsfYXaV73xh9UMgYRy4Gh4+kybbfefsOODNfMXKWpHGfN8rVP9BFc7X2C+yhq/q0qiTmZykEiX0R8mGZJnVcUY9eiMvApLBvZqbR420egTXenuNSIzkjKTQNUB02xgnmZDxsO6lp/Cx1KgGhMFxHvpWl+69J0V8RxKoqrjl7aF+hIhyvzp9jiBDytrdOeHln/FzvsWMF8qJ/ynIXfTcAVYbfItg5joz1KbFKQTZknHBXCIhUf7S+++xu+mFHJGe1+/gJX6zjXz6Fg1pyc2OxcB5wnk2oOrMtBgIZX4MAP1cxLfFwuCfxT4ockkN8tQ9d1ZKwDpjaGi6WWSpwLelSYpOjurG9Hoc0HtsRCcHnHoUAyDjRCuw/h8k+astV9xBa1kurtGtYkq7fwgXKO+pR8/OIB4H89Z8xdI0TIdd+AYd4eZsQNTXnmmkS9f5uMjaZA8bFLdFCLfERUFPhZcfzOzStePj80NZcJCYzRoiyTS2QzmmFJ+gL7MpFhyVhOfQPt+whXxG97ZizmmVF0gRwb1y7kCz6C3SSxlM3RMcZNgjQ/9MNry7p9hu/iY1ey+r9kq5WY44Y0NO1dAaLp+U8NYgJPtrD45s4ZvA7D7F0pcaHQSAVd/tUcOKezBAIrRuYLwq64EgnSZ5QGf+c4Q5j3ORThdxbBDIpnt+0cT6f9Qnlf5AFwFE5P4KQgrpyJWiBml8EKeoZAWKQ8ifTvgCI7CqFA/DzN1eKA2WydwUtxlyQIS9SCFdBLrOlEZ9dLABE30xrrlGX6MK3Mxyp5gdtaoBGmh1+Fwm0B/Jgof3MixnvONsiysgSNV4kUDGEO3+VoX5Tvhw5BlRKWoLYbw11nKhN0kXrn79p53wysdAnTMoVGKWVLVux/WHbHI3nscift2UXws1acKwLPj2/el5q9lisSiGF9A3cX7dZaid2VaXYDntVeIwsEOWcFEr89Vw9R2x5F4a4UAWIlMzGE16YxO9jGpZjFv4D5Lkk0zMzcA/623kSac9aRszHENDyxyOC3XxpUMqBKssZF5Bg+0sOy1Z421UIBDa9IlJBaqe+e8oobqfm6muTiqH/aMfEMBiH0ZVaGFTGgIdLjj/DnL7LGfO5jUk+Rdbcs99WPrBWvZvBqevzzGrZXu6+F6jeYZMZAGFbJwNoz528F20zgszV1RbJRB3Iectt9vsHi8GbzuGOYR1LSj068wwRaUYatY/FqROJroQlPjf2vkKnNUgrDuxBTvFvN2MfV9I5vR3/4EPAChDeHThWqF3zDpJFlM99clX2yktJbtqbhz/ZXammGOHNW00EwVU3pFasAnE01VsbVt8KdM8Yv+dCrEPve8G9Pjl3O3eOETfPQMRFYq6nCNChm4vwVggqKThKb6QOMpr16T1HatNQh11mRb5doBNtOxQJ2jcHMcfl7yV+I196t7RbTB2gB8EYuXZu8PeA9707t3MvcdH+czveJkROcJwRkZkbdIULMMLohdj+L+lwtQXFn/r2+Q7EVUIUKvsMrHXjn9MBTpQ7a5BpWfVUhzf7bkJdFNvJYOcYQarNd2wVlFvl+PC7niUIpXCjF7jAWzRg/NBmNlWCIxA9pkSGXnqSElO5w+Ga0y0EwLJlOHjHlad7CdnfKlaIrai0dSZRCesU9+lQt7byAQjy3ZbkxBsXBVgC8YHTlaoLh+EOddyBdoarxqIBWakfsgEykdlrTo3mlorjJNRU6n3bg2K9KNwqeoPAm9V68LK2YzHY5nV8OlmWT5ae9RxDFCkHPLKRYpxYnPjLuQYleUqlnqMxlIZy/eDF5nnPripfbiWwRBOHyxyDL/80y/HQ81lRGEyL5uksl2xyRitd7P94eXa7SVjJpsk+pU59iKqkuGd7e5oer8q/ywzxoJ+hAGXJZ0GrTqWBfJCxx4KzS90gs7YnsaIdvFIfhhzu691pOjjnZJ4CL+fBPpUbCN2wMV5FGajUZTW6xI+uWV/qlSkdU2x0xIE2Q1gwUgGdNUN3OD0b8VzmvtwRzbakX1pibyBZI6AmakYyGIOxknlk2fO6CX+qZ/NwwCxUHx/RSEC/8fVxl6mSaUMaZqe1XvIbB8hjgd7SZYWLKso6qKCP+V1YcsxfB9epwMBjtW4I0CZqatUbrrTlPjc0m9PWy2UDgoIyJWebo2Nmwyo4ejallnddEBKAPJPRZ8/nPrDS4bU7TYd1e+Nxo6CveuaFiJMOK8kvYpiY4GsdlznMpUSPRHZv/bPuJSz8IYEzreMu3m0nIxX8LIx0DePOaXal58t3+BNw+4xOuf4mSqBri2q0SrM3elS5NFhE9hQSFEF30/SVJbVZ6+kppVj6BTdlFu6QcM2E5bf3lwfs3KuOucanhnBtcnERZ4L/56D/Nw3zyk3XBRGIHirlcVKTnwAbiZ3bjDEPaFHNrUEB7Hp+90Y87e2YHBL1uwxVSuEgtMBFjcaoDpB4T/K65xonck49kJOk1CA4GwoOIYI4PqwSqvibG5FQBlBXWNk5iZrGFlxv6Qi6cjcdz+Hp4ch35/QpaK4tL+9uRw6e5Zbik6q6RmhjbNzSg1+Uzkqa9J8uPFMKHgxlwsvuBwgPBz/4Ipl3lzhXNSeqBahJAu+32+21VaSNhBohuVmgu+LVk6l/owkrSdWOjsXN6ixOc+I2RqTvtgaUsyhYZ3IGmVENS+RoK/+vqwiLzTwizaOpuDhTWkZG5NKPq07wjM0dzrdtFL+Nvgo4HUG1/mdhHF+8z7J4BsN65En/7tVc6zm9+TuxGMJrPP1r3SXPtXqRgauxqmQAr779ONzV7DOK78PH8sDCypJ8scLtAldfT/C5pz6g3x6eEDZkSKG90Wz9Fh68ESYI3YAa9y5rEL1fWqg+fkfZ0MrxXRQlD7Ff5fAnEPb2QUcTZbVA/ka70pwwKPMwV/YdHXGM2yRN1mzMKd+yXf1iOLi1LCBKs4jh5o8Db6duKQtYJ8nRTa3lnFmkeizymSQp71dSnZSKgqxJ07Fu25HZqZyLsxIbFOchkAfPd2Da6rjTyS1LyuAhOnQgyA1Uox+Pfx4C560YozQzAQHrIVVIDlmbwzKiubDjUHZZOOpfQkn4IlAdmM/KXXTh5fbC5tJ/zggZ2v8U7zpURS0cHyiqxahzOMSlV78uq2BryCBk/gw4zyViwaKJC9ED4oBqJ/7fD3dbe0rhTsirAYDtHYjUtnhvSKKg+d2LDTx0Wln9G5HWv20SUsCHbBYSuqPypfcgcBoumxb9wKZA/SPG/AgY1bLiAoo/vnk3MSLSHGCkTNEmK1+7rX72YtWLat05JJ7Lq15IPexSdftD1gsbI4NvvRaksjPGnDPyFX+Q5Qdh49AyvcqqgejyoMPm8isePn3DFs8W1nP6bSMeTjFNVY8GlELkIsxcDbPxU97QKIOqgh/YPEMDwNoRDpv+mVE5rPX5PqoLeLy1OHACAN/iFKVfNfJ99l+ap8ZFB3M8TNk3gcDRHEkBovbVaQS2Y6PI4IAFkGvXXscNN4kgsYWJBj1B0fEsicrANhJXv8I6XpL7qXrM9MCjjNAmg0ul6C8EmxJa1pbzLFJVb62RsWrRhDLBC+65hlG94gAATEEaEhwaXREe8XOf5CCH+J2r7WwUovWNeu6rDO+SlSfouiQ319BSDV26YkaXm4Sbeiav7yOgm/C/n8PQI2OsAE72oCTIyqbmuqNdwsoAPFE79XgfGHo4i/M7LS6qbqJ9azLf+flGrCrC1a8Qgt2X2qXVFVJmkeH92YnEWO96Lj6ZgALtq9lANjQs8ysJgwkqTK5p2YS43xxu1+STrY0Efzqxcrp5zlQ8PGdaeZGMB9Sui//b/CsrkOT7pTeOWSsO7fUmPHa9AUW4lzM3mJcV7XZF14VHt8xBvX67i/J1V1E7AxSVpw+81pD+wUP+Nk4xmpGHWAyIrT2nI0dPlYJu1IRtugT97djx1KYDHoKBbr2pZQq/T9TR2a57Vwh43St6rTsv3Cv7U4vviqdBZZIqtyls/mjx5RUDY6thlhjb/CnvE4EY+fUeG/9sNc5t2CZRvbXyzZGe7vyk/p7/j8Fdt5CuYX2AhcnfeNrrVBcJ5ajDM5bM/xNNOJlxjqy45hJYE+FU3fgOVgXxuTx1hfS2UtCNhAwXei8GIZVBbWu18aEcDmLaFTN+WDgRc1ctqdOiF40BRFXRen+9DQGAcEkJvrPmXGEYxw77E6elRenaOVCuIZECULYkHmUk6Yy6Ec/oVFSBcKEg3ZIMuNSXZ0LPFmwkXPf7u5qPiyZwv4iPzryJdmr7ZaxyG/PzNPw3PFp65iR0R685ay/hukjx5Woaz2FviGuua0TN8KLQcW5NV42PGmmUFuzz/c4qnPL7BYTecAc0uSimX7D5qtNLfiO2b8HBBFU8MY3tb2j/kVcTJN8oSSA4yxSOsokcpY7bNkhblvQv3yTtFKK6MMWehD0BXJjEGR7sEmmy6l9Lez+ASjgAA==';
  const LS = 'mod:' + ID + ':';
  const PANEL = ID + '_panel';
  const FB_GROUP = 'https://www.facebook.com/share/g/1ErnkjeDwh/?mibextid=wwXIfr';
  const WIKI = 'https://wiki.vktt.cloudram.dev/';
  const QR_MLT = 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAQgAAAEIAQAAAACLjVdSAAACYUlEQVR42u2aMdKcMAyFP8HOeDtzA+9NnJvBnixwE2+ZDncwA7wUZvf/UyW1iSrGhsJ6lp6ehIm/WMOV3uD0h5cS9AMctrWLm3069+vyh0nSQn4Qx6ekdnfrfQ0zQZKuh74d4BavBFFCh0mLm30KI/R1oX/7PIX04CnRHuw+3/01Y//zRn4EjQB7s7t8r/a0Ji3gp8dkMmjkVi/NEKXheujLzOxOjlM/AnbY6vI9d7zMzGrLdB9LRA3isA234N/LV0O/0W2/rx2vqBGMBtrsNcP0g2d9PNdqcTMEjb0kacNJSmGkvxz6SAetFggJ6IVJm1so/hnq4n100G64GQra6Gi14JWA2k77j9GwucW/q15JZ80fxqjq/HHY6hb36niZDeWb/Q75cQqgy1V9uu1mnZc0gtgb2mXtiuLrrTre39pC+9/uvjSHVLYvqPjapej9qEHY0W44zRQiuJw/DsBp9ilopEfQSouXUpRUGxOW9ocvt7//1u0JYxy4HvrQanGlDizowzs79EOF2WH32TpevYbS/GE1C1Mco8kuxoQm1OAWcvdZOoDchcT00/oKq77S/hrj0MNBqzczXjLzm75bWXWzL5lfqk8BvxVfLzhM20n7Ffb5/0UVbOA0vx5fob9a56UR+tpUgZmZWVeqHEQju+FmXg+iBrucBjrnQADRhjMaSnRMw7Mu9G+gBpfJcbKzytlv3H9lO3nwonMPnyDKjEY3XA5zkDTU2hHIFkeK3m+V/StM9mO6XtX3NQdKxOd5/t3nLsdUXz/oM9+fQ4oaEIdpw82ERBz6q/G+/f//4w/7DbkGwjwXO3nLAAAAAElFTkSuQmCC';   // mã VietQR nhận ủng hộ của QTV Mèo Lão Tổ (Vietcombank)
  const STK_MLT = { bank: 'Vietcombank', so: '0041000355587' };   // chỉ để chép, KHÔNG hiện lên màn hình
  const QR_THE = 'data:image/webp;base64,UklGRhw5AABXRUJQVlA4IBA5AACQKwGdASocAlYCPmEwlEekIyIhoXR6MIAMCWdu/DjjMitJm7OvTu92JDYjlu9/yh/cX1nzb+j8WXtVznf4r1TeYP+tPSS/bf1Gfsv+xvux/8D9r/eJ/VfUA/qX+i9bD/neyR6DX7penD+6Xwnf2z/k/up7T///1jvyv/O/xg/b31afvP9r/HD++f6/zN/Wv3n8ef3G/x3344g7U/5h9g/tP95/Yr+1/sp99v5j+ufi//bv2g94f2z+D/1v5AfiB9hH5n/JP65+QX97/Zb8FIGfO6gH8e/lv96/u/7m/3r4wPr/77+bnuX81nuAfxf+bf4385v7n/////91f+LxXfpf/Y/Zb4Av5D/Sf9x/bf9B+0/yAf5/+W/0v/s/xnuz/Pv9P/2f9n+Vf2Jfyv+q/7z+//vR/n////6PIh6KQzcUaK4MhAvpx8C4TijRXBj0gCUBP70OjyyA6lcfAuFDUaLkIXYYUibg7Df9OPgW/3S4F/vo16O+obqpQSMOUYTnIjjOBl7XT/5U2wQqRKwgAtwqEg1MA3P+RJws1mdHWeYw1YMhAvp0NxQ+SRF0fPie8mN4oZx+p345gzpaigOykDQ49QZ2TKIwlhAvpyPG3uJ+68QOELkTXEy0ygtOMVctGGpv7LZrzXbC66cx7zq3YpQR8HFitssWaAvueTtrLBiVCTsirfYMGuUpdnQbUEOAfYVWOofLWWs6tDpRYfQzQ9XAz9vv8HPYjMXBYBlqsRXJY63v1hXFUJf/XuoKCb1ofa0QbQdURn+FvUa+udSu4Qis/KaJrSIYL31T2JxVhpUyutBh8b1D1SKwHe3t9iXGg+8sAeII6pablAehfrNq4jZswuEHeGD3UAjv2nkUd3RdBsyZXMudKkEsIF9VtUTcV2NxoE+SJv8DCNNyjxPWzipS3sfBxYrgk4CKtIb5TTzfwquPKDdhML3nPk4qjfKcHvz17Mc8l3KaD7FKGiX67dq06T9cZZ+bZgTXMDjVTUoI+BcJxRorhiOM2w7S/QpxT4dZS7TyuDMnWeSQSwgXVzNf5EAbbWI7fmWlu/ZSiKtkuD2wsdmc+TisxcluG6kIpYD8kJssw8L7WdnkSAThYbZRIH33Ck5LxNHcetTbgFy8rvYEpG5jQzJ93Js46Vlgq7OfJIPw6IpnOkZPYzNpSIniCMGpk7QyXzEYmNbcYe32641y5QwAiWGhQLLdizuWvTVMQfXkOkJeqsrkIvVT0YA9HN+IAkd1g1HxpieLWwXD6spk3K6niW4D9rhuOudI9IbrkQaCNQW4h4LEOsjL73nzLMly8XYb09px43M1f6LGM/J6vp3z2Sw8NHs830MWRqTgxApiPkZBenS5EuKD38WjEYw6U242tFagTsHXptgiQqULXhmKjsXpHc2doAzZrFFTu4SoouNL0Zbl6dLN/yDVMS0cxtnHerTXozP0xNq9Apt7IEdJfrevOv7ntWysOhqdq0GPm8bjfzwIJGEHIv7Wd/Uhgz1t7rfjrUgnl3fLowra0mzujjiDW/Ve81MHrKeH5/JwWSNol7Mi62xNN3EZKD96ylKiJRwbw6PVurx0tOvTGLw/xphJvC+ekRXPTWdfcTkGUYdvjsT4QIciTKFDkaIf0WKA3wggQo7kN5jtRspennDqKWdrmNAaRhkVQNsWSmmQYasIrhZp3uRtB0UIub/Gv03reGnLCybuYwhyOUuM3AUktzZl9hIG3OLoOXiQfQm8f6ekij6BQgdT8gBZNqWz/NzX0KrqJlnGe4k0ibmdS/pGExsAtQccFmJgX2j+G1EXVtHETme+rmf2HC7izz3ZWs19PTKYBPt7L4X/8jkYxVpSltMm8py5zH0fFZFzcda6Bcjd9ww0J5EMfVmOIUfS3ugYg4UAmlBhuNT3TJ9BrPGKe85ICm7uv2hK6HC2NRw5b3QpR0/Ji3/U8ewTR9KPNiZe0tcHCjmd452Utb46Yr1Dlk1mvFhqN/o4SfIMLWzrpsWrNSRd8YUZkYSWR19K9cxJet56bjTdHnPfXwdQX/9lfbwoY74bazyWX9f+Tac5YrQeO5fs+YcOoHdWQLWsAccMeuVM6t/sSMhidkTW0J9lNi0iYVSizWhfx+nFx4axMFBApPitlIoSgF5pQJVfhK5YFbqAkIulwlz6i4GZsTUzMY8xy4HeX24X8rt5x1HJFbU3jT5Hgz55Uit4WKMbBDzqOUJSuEViZrW22kVlsM6EaRVnzbHTa+0pT8FwD/MgBL31YZ0u7VA19XztHirmI0wB8aATihM6VUU54ZqGhWAmEb6vg98EpyoCOptPOqrvpDZ5dO5OqcgXF4R20SQYVSrb9ZGl6zTkVeCDIE5xDKtQWIeyEeoLeK0faDc5YLJl2q/f2Jn4LMMktvMZcKcPl0HYGi60kLDPpYb36+uKcI28AriaElWDIjzj8NQUmy/0BrDpOzXy9cs5lByC7laaOMjFgLuihKljb83a8jDjKZbmCy0T99Jd7G2+29chxoB48h90hjNUu34XanRXADdrxb0UslR4BR3Ny5/koZJ4BGzW90hIMoOqm3aG+ZSRrga/j5dr+zTLA2sYQ4sCbbql3hBqJl1Bfv9RJbScIkw8aqChUGLaezRYafcoEun4KHUj+SbYtgGiq+xyPgIU8pyPFChZ6SRFNbulOUgbGezuOav0c2675RhvLNlW5D3RfJ+AbjenuM6ucGhdwJ62+UDbNxRmXX1y0iiYomeY1Ej0y2F5OZMn96qRFvJPhewDojfodlfwD56UKkPG4898NKDSp/5DDTW27yufh3vfYsqM/U6yMwai5YGXvjV9MwHUPBZB1gR09+B76qL9OPqS1mItTOIzFzO2xZ0k+eJUjfjX2SWvBUlWn5a6tKteDTmIbsNmL8eePCQx9MzgmSBFyX5C0TaCGAo6wR/CWc7gcLPmrPMaiPk16QFaCwZVfTa41qJi28YLmuoNTrPOKcYeYAniKzalLzyY5iDvxXJIO1Pn+P8K4STkB7JR2YUp8w3/TtJVOM9JUIBSeC76CBqEQ0IPWBLGce2ag+jlHwVwgYyQTOKXtftC6XY+SkQSPvJrnH/s7H0JlF3Yy1TsIf8zGuWpwtn/qhxRorgyE5HcTcgGOObHRhMm0dEglydZ5JBjHqQSxEtL4RpAvgXNJFsXzZvpx9EWiuDMx8I36uDJOXFKCaQlhAf5vjarijYvEIJn2zEMAAD++94vuJ4L/lLFpHEXPK+pUQ9dFBdx+BwtcaXlJGhAMjVF6T2EQ8RYKMULMWfwgpSxxyIKcrcKYcCD4PqBy3EE72kIQ3/RQJgDnargVrfZ/RAFCK9LeR3EybjFqosR5JgI/+IJEzSxVzOlLYzD7EOVjmRSyvjfJzGxBGW9f8EQkxXSQkSb5s96HsnyddkC/69kH+RvxK4vGYM40daYNKVdQRHfclD5ZKk42HP61HTlmydVtizTz+dEXgvGgsJk4CfTKE/8M/1TksV4R9ykKcAX98xoSzSwUFS1NRpcoHyusuE4lmDp4bhVSu9K3b3+57F+0PI0hKDkZTyF/7np/Pv5TpLbyzFjOADhVVsh7tQLv/DXQd/TYal66dh4+tKZWQ6YZvlD1xC8+d2B8DQQV54hP9MYZe5HVeUdukI9Wt3xsXtBu9x/tdnXr1C4QBvDzqfj5zuBcJl9bMemv7lj1BG+5k5s6YJaBgO+1MyvzlbPLe6jb1wCX+xyoKOP/z6C0xWi7NPQ4WZItZFxZcNyeodL/cG2cwpuxUdEll+oIRQ7oeDnLI8E+cEhyOEXPKsglhqxukshAPamZFLuXRGpp58bTCtooIhg8FqVbfHa5b6vORS/GGgcgzNh9+jIuTEZlrLyodbnaRTJeO1DWVnu8w3e18Enu7nvZAlBMOXy4i28Cvci95FecTjqvzcq0iYigDaG1FonO3NZ6Ip34byJdV+LwYPphM+7Ug+eUYmLz/5u4gj7DG36+yaOgpPGHjLDQoaRxXH5ets6DJ9WZY1XLmKVBk9IQX7Clsi2vl5CyfmwcqVw24+KlpHKm/q1wDjNNchdh3lR+X0ivy28XzBikVpNJXaoWOuYs9CXmlTnKoUvygmbKuBZDkrN10aELeASwweUNyEz+qUWX7LEqIx4cZ52M74h7rkWf+DoJ2/EZMLGMlg0DjarSLhj66BLoS+P0PK6Yric//UDHM0UvTYpbbPSCnBnPyLwmgULMAKuULYkKTKnSA9mJ+VvaFhg/RsSwv4XrbXi/LUacP+pCt6n3K/+3ZcNA72g/Gr21+Z6DZPSdkM6XRvxwQWqp6qHJOgz+wumELK8NrXB44AAlV/7oaTYljLkP76NHXRKcu96TuQjyCQQ9vLwglSAA8aHlR5iBdASKcMC3isNCcUc93deWj5NUjCE5AiUhsmiOcqq/k9M80EMzkAan6xmki8XBHTevn+KvfjNQzzeYnS7MKfp701tm1XPTN82DFpkBs53QpZLTleorcP+HzKYGLceNjrYwy/rkPNomgpxmTFd4sX9L/LBz30bEEpG7k7QO+oqjsHbEfV7vgJiaH/X66LJddyCVclz44h80aaXjyZq0gCmNJw++LJTDZU6rAGfKUFO1h6dw9bIkzO4X2amIZQ0wCyi9G1srqXEoMaph6tOtQRBxHjWwDciPA1UHX0D8Ol7wOCuv2CceHTnPfridcz8ZN9/sco1GhqaZyYnUy7EbWBq6yfRfL88Htw0LlA24gXLBqquUbnd3+LIuAcSaBwr3xlgBm+kQPKZzgWE06IQInw8eQUL9z7q7vwEzYiBMQ+2v99v29L1BNYcvVXO1Qe3dZuoujJ66HC5iuzHJLAdWjxpVo+8GhD8y2gd/pBTK7KxuRaURRoXADaK1tmimn8L/QqHJxzGVETdU1dtSjlYXzZqqfKdvVz6PCYm88lUvTU37uadANY4w9SCvp5uR0WZ4QPx4Rho5I/QSoee1W7aumRGaqXs9BWG58kqp5x/dTyKEU/uao2hhN3hpLB2B6wKffsLWPqtBNzeoPk36+iPbE8euXHrgELNdWYqM/bfQgZUrOoO0ChC2QWaLurHNjEhWs8ftyOpnJwpddHauEo/Mmn1DXtzXmHx4LJuGNpQYjb0if6FV0xfAG0RmCkfInkuZZUJvZtXUYT1pFhRUdXa/Uip4A/iA9D9XtyoKSjZJ7vYz6tVq+zdmCcsWEgJ8XYIXXMknYb3m+iw6Saybty/tIbLp3ethfQLVM0ZplmQ+1hZXaadah1HRsVU2FoIxitRJV/o7FmANygaVQzW2C4lXo3MTYf6G/ypgLhBoJyoI8UC2q7Bl1yCbG/QtXiwSBJLtQ6Ty/+IYpd1LsezLVv1mwX5Tj41zfAFp8LykWZxtBxFTegQrIbleNgX/O6G1LrgQVt4qCvphc9Lx6izvPL9L3eU7rG3AqE0zqMJ3tq4FDg8+s1iJbE8wPkaQPLu2OJjLvxuYr1UilnafHh7KXC+IhYmTg4RrWYcTMQYQ7VfO/iM7jkB3+GbVBA6CK68VnTWVMNZ5tFZJ/yBOvTPh0UHtdGiiYGMlYqG+43Vs2FQ66B+TDKo/5xG0VK0u7OrmPpZd6uw458SMciaMKkcj9dsMpJiHZ2Zce+/yY0jRMluipqTIVMXAVaj1rtq+/xno2MLa4fuMqj3bfMbvoLNm0M5fpzyU4rO4S18iyvYAXOtBOBzHtOEA5xk1gypUENQcR9cb+r0A4Z7XLYlDKCrYlx4ZVxZ3hOVGefzct6ndUezXxZU/fPdgxS7C9reL4jPUEBbKJcpNfa3LSlVM18XzIAGIdPHdjKfMLh9EIq2+6LHgRfJ4jKWYzvXatNnfMExrpnpLVFFEhIrDnLj8tEv1+S23ixIbRczQuxaCAsm2F5zBEfTewb9SC5pFlR0x8BXDJtUE6XeePltsaaH55vaSYMNWBO6BjC1tEqiURV/2SdZyWHqzh7wB4hgd1Gk+cXwCdBUTycV6IwqRy10hh0lDpD5uEBTazH44I90Qq4/sN+VKOJOicBq45en9nO2iXc03n6qqnMIWgL4Gzca3bAo9B52Jf7XxTHzgGhvae/C3QaTeqWGtJUJmxpdYMAfnnlrB0YSNFvLuAwgmFyuHtGWlOH48Wn4L52RH8+u3cfRx1Pt7ybKg9IvjJKTHMV75/BVWzdm6VrIck5P6LxHq+tSlp5ykrf/9/5G2OY9viatQn15FOWBk2sS0C1aecMsIZyCowOAaRpXKWfbYot7wKtlB7T4sNalWhlg8JQtVLUKHgYIupjut78RLOv2mjBL43NxrQozz9QRB7A14jqUYYwT3A+w3McKsPbJWJM+b455jH55/xPK5ACbmhpBdz0ag5N65k9d6o8oLNvOxH3xoaEi9eXIikZBGp/kpH+xAYH4MYtIKKe7ziB9NF/P1wNAAshI/nYInvbg3fZ/6nFGEmi8ZOrJwaPcbv0PC2IvUsPrL5zfq7GU8mGV+DaaqlDaSMVq9GQn5pX/faH+tFpnO1yu6GIl+mF3fY7YUBkOfznyWuBXbtIRtrwSivZi9lSfkluSFXGHU0+gaGsyWp+VOEhUFizH7FPk3eh2i4J3eEYnwdJ7cDLGwaZXHKJdk+EPW1T/HVTlsRKVP332Mb9fmqBgcrLGvZPQyJ9l+BWRElHIFDi520HqwkeyKRSS0PGmxCN/FuwDZ1ydC51IWmunSS+saCIioB/KXtUZQMxNzmQyt4NmNTOjCRUK4EDN7DcjRQpR/ZkaGtz81YiKy11c88nsivEBXP0aPZI67Q9mBQNmVPdSqvJlBae85ACjeOODWZYN3FYudzI8FHxynzg5rWdwhd1wndgmd6/4lcFMar6S0bKH5wmWsO+kyqrsVvkWmdccpNA5l6xalPN9fYA1D8f3iztfVl4SgEQkHKaQdx1+YlSkv7k94PElrD6+S8fxlKkfBy7x1oypsn86l4aZYWBQzN9NMb5qzDq9SPaJKUxGAMqlB1pVCwqAy9zZMoBKMYV5k4UtttKE3XI3BNvyLCJknLyprP5cmPd32oaBNlVfBe5XqCot73JB/ueYai9GMG02WnO8vroVjnXqmO4S+TdqNCRsfgd2EJUON/3K70dVK0r3pgx7SkmV+eUxMbd4nS6ad9E7gfECWaiJk9e+qWzO6HQMchPHYPylLIBh09dy+SqvQKbsgOnrQBC5JcAMWZ3qFQ2ELECWuWl+MdZG/LTt/iNCBWqB/KcfJrI6mvk75x+4dxns9VcjvexgLZgjsy5APUi47cQ0GmeRn8KRlTWFTBK1hMdLOiSD7Oi6aDuyaAftaGmpGU0ZnELFYHVAeMMSGYnTOLWmcPj31H0LM9yW+zOSEhlWeEqJg8Cfk3n3fUgt5LEnFKXeo0iJyKwjc2Fg0v8xWLfBn3Yt7TMMJqialYhuwM4vXFnPFNsgzJRKMtR8aLxQo2JhCOXE4YfUp3c51C4REcKBks8/SIzWddv8vo1fexIciYbKuA7pWokaeG0AnNq5+kqN0ygaLMmSwAaVxKk7btRqoRouqFExEcSr0cQtKL08OaMYHzEZD64FXd9O8ZKSd7ujREC/+eNNd2lLhlJE+RADU4KOKn9QOJDz55OUHuRB72+1oOlI74AtVGMCyvQM+k0XLsE/TCXFHtW1juQvE2hdud+AOpSIpM7OjPdTm8VVYqjz9QUNVFb2PX4EJ3uaaQlXnH3kb4U9Q5tToZek/GbKef44J4Wed3rMgNTAKiHfGCfud4dreisWyFMmy6x/PSn7d1/LT4O/E91XKU1Us/E+epvN9XlMYy6s2+uS5R8vmPkZvjLTuT48Y4D9K1rPNCH0b5JSsuWlcjW2Eq2ppOFSkMhs16PefOs7tl1Zpi270gSX6LMmRaLRJQOCDMWjj2DnOH9IzuaDn5Xpfm7PbPRXRfaJPT1Ro9T6uk3hLtza7G6RISGvOEQ2bSHvVEOk9AO6SwZ4zg11lahy1PjgjQlmdE0gwSfDF+iR18Obb/30tp447iciYQL/1EU6uBbD/wZ5GcxI/W0k2P+8T3ehaTOtmADV+kLHA9U6z6QEMDHyNYG2Wv3IppxTG51ZaxuLk5kGp2F4xmg8osubSKFGJz/DcbOOD60qtxEgtTybtepui3kmuPSU+Ep3NvehWcgZNRfveAtxrQWG9qn1KU9Q9pXb0L3WBBv65FAkFBtIR+wFDxAZD1M6a21+kpw02d+nk4FavEWkqKpmlYH4e9Yw+5unxJ/su7eKN2y8ho6ZUFoR6Bu9SIvfGdcdaql0rNKyJfC9cjc2CKXIQN58bhHvrSbJqgK0ZqXOmbniogCZiTnR6uI6JIo68f2zjJcM/dx0ZHtv9h423LJJ/rIzNE8njadRoKnZpDt1/pf+CjsxT1T5kAdcDQuLp/F+wLuQPYylGcoUYnPlZ6QB6mq6t5QIULdgsV6Hvsf0gVzRPBMptMHXkGAwsGxd6R2mdaepIybJ9W0TBnWqC56x6s6LzROeBTFwBCHfquBYg/qkS0/4Ht/YrNb07ZGuNXvpCVcNl66maWA180Bj6y6O+DCaU/aOaMqCaw/p9R23OCaSgmG/NrG1BqiioRlc7vgf/Zr9dW9I6IPOfiaUmc6ok9E2hBfT0jquqA1QcyEoNICcLqHuP/ERM8UAZzhy78TQDOZQ9KKqa/v3ecZnDi0m4NhBoH91IFFHk4Lv+IX5huHtiGocc01LYUQl0XgKmi2MQctQyZ0CSOsWmWo0E8RG3pRVxXedom292x5PItreWt6qoDJAfhSbcuQlSthdaXsm/pZ3nlchoLKdLUc+95Tatm0JDT2vnPd0dHSMM4vFyiOdY/O4edRqtw6xDRdMfICigVn7DOQtr4FM+jXWGddkzBb4viO6I7n+1AHVL7+HTkLgH2xFZs/hNRXOXp7NRWNOtUu/AtG1mc9A+V4/lzlKCsKwq6AZ7oFLfacTaLkPNbga4jpX4XD/PmUdZQtpa+xGzQJCvFaWCzCfVAPb7IyVwRzu31khnnA1XPmddI4icxsn6XQI9Hgv+EiavEYeOTS3br26uNjBP4DT7GlSYcEwkkSFXBfICY0FJb7tvlhu5Dl28Ksr8Dh8L03PRoci5xNtCV+UfsqPeh2sOXUmBCXRj3wbnW99AWDByR4ZNpN0yaMBlrlFDdrp1XHbhCg4JwrqWWg9e6fup84HoGIuO11jbLNxma9ATzwcWIgPaNA889Sn5/zos6bmCGzHS7YYOGX3whIgyXdplPXdEijuq/KSkV2eE7Jd/Y4f0EDxQ4kYUZVoH+dwBMSWFvWsgjohjC/PaojNUg30EqxXzDRrbwR72L1fyCzeIpYWPMAVAvEiWfYJnF1j25pL4VEvy45kPUcnwwrnM4GTa5ChE4T+No/Hm84YPMVA6+nxyIqun4+bfUFW8yuyOgrkBgouFq7CdBVWsq0hxgXzExU+SdZl/8PXzB8jX7IPLf2JqYtQOSfCrJ8REDML0KVrqfzYX4vuapXFyU2T3IxrAi7oQR8LjAqoV1kAWPmsDEV9PEOLNGWDN9lfGAp/QLgiwdTx6D8vrUfYKFbxmhsOtKAr3+Cx9sFNEfSeRil6IZ2rcvpYPDvYhOAypoNTz4HBwnRYDfTl3uB3KFNCKzzLIsY/aHn89YRDAFuGbR3R+g1OsdLZ5iegejQkSWfdDsLtcQCDYpxg3zRcjqt6N4A6l9xDKbgIvyCVFA0s+Xx9QzI/bERkI4qhdBu4QTCmmyrKfkZ59kU9XKh1m8sIrBHRCWAFdbwVHJqVb1lhlSlOye12glBOpdURk1KU3hjfWo8GV6yDtCtv2GF4RJ5Kjs0vApHruFigsrssw5wKeoxl+3wcTweVj8Eqycnjrbi822/UquJwc22df4tLt6uSrMvgKYXdTVuehtwtqoX6H9E2+k3mRdGqgvzYztzGjOic1gcMlsTWf8/p40VMYM3sl5wy9ey2pZQ1a2AkUOQ2UCXvS/3JxT7J5SHGdrvCV+s9i/WqkJKsXYdZJU5W8hhxJIGLT7OmsyBKggQ00gRnKUDx0k2lrLmuGCnBGyZ68DXWQBaB9BgVOWpN9k8Jhk9PZd3/giNWqyfyufoZFRvb/wg4f9CkYDH9OVxNdufgbplpbewNLl8+7s5WzxZMkowOGjcdR4Grtql9T4NHDGPwQ/Iea61eVz8Vmd7+1VvAa1a6mZMMSWlzNy+zx+39/exgCiTRzGtXSfQZzTfAWWw+8HIGnFB72kb2w3tf5XvD1g8M9T1ZuE7993uHNE0KGYczHSPOKRx1BfUAkjnGgi5qSCfPBaYqZklFQsVVU0wxLJySvvcddT5cQ3Bw7oqqEa7w91y4oB6u74897WlglVGsuFemKfaeveoC/uHwrl4g/gYo4ieGPA9qt6265+LBgSpQXzhlPc+bsOEdvjiyA3wyOVIkhzERkO1jIql/a+NJJnKNIqV7iY7yCiGJ6S8xHh72nv9/T4n7VxxPMK6WsjQjRDAOCMvNsct1m/vBetO/wRlRn+CSzQO6oH5akSsXCDzXMEeUwbVMfvRqX3yW+6wnBrbUbFzE2tdSOpCkQ70dN52Y20ahle05GVhp4MZ3tBn9fZq7jdKB3IsoH8QD1bBu5b1A4PC+cGgdu7LstVwheKcPz69cmKaugaO07nHmVhE85UIcqFf/vNft0pWtUPCS1t4vphgZHNMue726vBhusv4cgOAtJjyAMfdxkFphuv0VxwxeQE8X2fz8ao3CZqRNvBVFUqjGnwuo8sh8icYBJcxc+drjuA+kJ08Ul2ZHZyCtALxN6/YkreH7o8Y6kniKtErh9rDEM2H3qkvuzy780qhnWa3eEnGj3W/YEcZA0JNjcbpKml//K/8pyL810tA9ORbapbV7dTuXb0E5cF3DRS2d23KHrDnPVo2EPQIzu7bcYBKrU74bKJ3UqlDDoC4inz+k/J2KAgTt/L3vsd9lPQPnxEgp8qjJzihj61MwIfAlnRCQitGqenXzSzGte4BEXeIo88bWInb7zlz9/wuJpTIHi87ZYB6j+nYZyKxPyT3GPgENxfNrEcLsSa5boH3L+zK6L60l1sYwLJe0cPUurjuIJDr19W8MjGhKcQBO6lW1YyJkNJuiIRwl06/y5vjcEFc6h7EIdCq0DyUVeam5OuMaA2+KFntJOlTez3YAZ6T5iuZ0cDgyhGf4fgOFh88gz71y7reTRU2DScxl3GUlGlZ4IcoWJL7hwGZ0+6xD0KNiKb6OoFWNoPNG4hvolprn8u18uWobZlvh024bkX+iQBW70Uu3ocdFZR5Q3cvS6JLJmuFBZzOuwid5RSP9HwZ7+mtVvaIxdV2gtLO+2uXb1yTy6uwvY5m/3KB5gPQQQN7i3nv98dguFXHFmaOJcVfxGOZZGPwPupk+QByYcFJ7qaDmMs0CM2t/kmqPvQOrJJlAaJF0LsvEYnBCCOVDVeCpJzV0v8hreCxUR8jxg/lbAbJP2+PDcknEgpxRWe9Q8jENzMHKQoyBtwK3Rs1WPtVNvIPVlyk+NcSXSnUlf2jxud238bNe4nptCFPTzW+vm+H/mKhtsaLkUCVkNsOSs7zf4ZmOuLeB+zSQrSMPiHQ+kdjCIIdI47LOMHVc4eMbJBRJewFjzbv4Eq+eweic3x+A+/hFAzeJKiZWFJ0/Qr+cKi+Otke0zfjRoC8DFx8gL0LyGMMcSsHGHiKE83wmctrg4IU/jeH8CvCWteaQp80zq79M+P9AVZ1pI5JXjdCIIH1FhprKX09sK56FxBxzKEZ/8TjZ8wf2dmIAPu8+PqpakvLZBlHCH7N8ndBzfPdbFYAcLAwsDgXMy5z5+kGlcuHfkReQeMMSGYnTOeYvzou7ERW6oeD5iogUszvbsKSzs8mlz8zx6bl3z5RfBZHPqcwczt64keqaH75/GxUeqBaZmQqb78sow2agxtOnlXYrL4D3t9lvkwArPW7nFS39xD7JNrf/huhjsKUQkz9/jM9Hlz5/G6xMbRG9ku/F6E7DxWmThx863UqECh68IbhBtsaeadocIhZBEWIoQpnepDLhpHxj/dnD6Ev1yCizIRv2r9aPOc0b+njcraYXDoxoNFU993D5rkVaMvAGlLF1KtdhO1dd8Ig36Vu1uSoCTBMrjgTn1MUV/IZAq7P6LC3K+A4FmEORCDf+tIzIJmeEAe1yBnASKcwRtoPwU8ajMTcZTBRQBPxfLhL5MXPalbi8jb5UslOHS3G6RAmyamWO24w+tsLycyt10hgTnr5EnbzVPCSm+EAp1CIOPDmBrHboVhX8OFGVzVHz3Tm4X6C6MELymP8NUOuz9qTK8QPUOJ0pxt8JzGpnwPbibj0m1lp5ybsRcZrGdtnwxYip0YVFHTNRLEXFpsWi6ruCouQc14a+bGTu5CombJxBYSVvLYTj9VCyeslTaalcZfaZvNS8n9PvVn8GIRQ1BEZGj3ZsjgAiilfOt+Ct48wFP9NitUStFDVcUFpigRCuCt1rHv0G8RjLxTW2BsFW5cy1PdB2jirhYx4njO+4hQWm1yf4LEj7Dom3FTspeQX+jbZd+A2iwsSBU8gxPKe875NiPWFcLwusFfJeqv1syecNGJ4m/9JgrRO0juOjfoGONn3Y5K//73kVFTEsRNnRiW9mNx3vANydBiLtu1khlyPJU6eYZ9aiem6W4UZdZx1GnSXrYj8Z2xYifNprEttDotgiSotcDWVmvLwsc1G8dz47YYBcdLSn3gvxkHYgWt/rtxEUbnNWRLdJvsUEFjxFhUtftkU5nFc4xG+XkH8TruOjsP1YHKkUQTm6kpdCXRd2CpvJtupVtA9imoQx8cpcVkyD2IqY02dIp/YO+aS0XlCIRr8DDiB14hg9k0CS+FY9ml49PqbojtyJo7bXodSMAT9EWztV/dc1kJrFhma1VShmeWuNz5PL4uy2rObf1PMS4KA9Z8YKPPBP0zLHV9/oCduoGLj4Pf2Qp/2QKF55Yujf7+gh7JJpL8moX6tzwmwotcCS5dO2QBf+Gbi5OtMGqfqobLcako6rOW1n84vkvTD6/Y41xNOEFdvLLg9XMqN3v2g7VpeIp7l0cTzv0eo0zXxFIE/q+leqaYMO3hqLbRBymGUriwaH9dvvnpqatUwF1NSxPnEXy3j7v43WVeXTlOUTAD6aBRFSNofxtwVr23MAusIdENM4p6Pg8+q3zx5v00JMMeovAq+zOaeSgWexnInxwOKlzUZDaMRB7y2XzIW+p3FnEqt63pqU+yA3Lp50T9OjcLu/r1oPK2RK5vn58cCLYC36ptZIVjhl2JIAt4/fGp0QZqOJR1Z11N3iljW5a5pcfPwpBfU58GtWLPvRwKs0o4Lkgq6nvXo+hVH2gkrvKcLeTPrFaCIHGH+0R0sXxIf/Dj1jW/kWmKIGTgXhKbhB7LyE8QAF5EXTJ86HKcvsx61FPMUP9gvcwAqQeoxyQ3Doy9PQiTYa+rp1dzYT+kKzPliiyQgQ2ELWQXchTl9dzxO+EWgtept441/57YFWX3W61jL46Vq88EWbISvkT0SfG+lSDfL96DoWFiasDyxJcCNIHS35x6DuQEyd0IO7v5X7t+Nq4VUW77CWWwTOu0Qh/qqSq2To80xupDSmCJCLezsl4cn793mYws6o9SVha3qry+FH0E8IX3pHneS7Mi0LFdg7s+ErsX+/LO10saZ/EgmT8JfXopqeYW+N7ibAcc51g0pTce5RdqTkb9FgmLe/88D5v6AjmRGL2l1sF2DnnpAlZkRdZrUK1p6foAF/8ljs/ObprXClECRN+iNyCxHkb9S14NZr1Bjs4h/cbIOxl5QPtIghvcSgifVSlPspD/UOejOQC+dspGojkVP5Jf1qf/IzbTg22y9zeRyORB8fdFN8EP9YTSWxB3FE8+5zgkJxmOQX/jhqjEaw5s7/jzp5+6mybuawH/2S1PkXJHgSMoe+VT+fNMXra0gWMSQ8TbMhNldmCJCrRkZK/McrigOD9kKoB2kvyO3SjQqgvUa7aQxgSGSIfjcBG2aJ7YaGV3UznoHS8A9Ybz/Hw6CTjd2J/ONGb6fLRTIVtDJAqeNSjhcwj6kP9X/GI1EUssRiBk1ssljBhUrTlz8A1M+8BoSWIBnAX05bEfFOzdHKJFTqEulSfSpFw9xc49++QUnDu2F4dydNQYCyKroyIS1tFkfv9ZyAPy/HTQfSbHNts/OPiFmgCMKOBBczquxg2NPWSK/PwY+YU/G2uRBgQL87TG454aMLmYOXFKxOtMUO9jTgDvcyHhVc0MVF/CJy63TJbMxx7VtWg7BcL3n0JyH0kGLED8Di48CF80v2mUGgUdr8hHr50JYF337w6GHqq3VYgtcjwultrjcAbiI44LZtWsgm4msvnz36Fx50XQkCYyleVO+PiayZGKngkbPzS3Uhy1/XGT7h60l4DjcujDbFgQSU1Jgb4McYHssgtRqHQ+6YwMTThJ62ZdNrltRkmLUd+paWWycv12Of+DlLQZ+afGo2VO8DTbzAwHDlMXd3U+13wjUPA97r+dqi2kV9lE9wguOWAYag1dS5/QdOqKu8S/G67ESp54V2cDxTYs/SR9Tb7RxKGxBNBFbM7pJgxFl7wkpEwekl9j/UQX27t/IiNOz8yGdmPJbKASY0RtmTtUM9wDVzIVRl0x4/HPrYU+bWHWKY3rH+i5hGd/UmvIBaoGgbEFRDINOar8xpIG/WRC5rImIEaqzB5b+xNTFqLTY+3Y2nf9NZ+y+Yv5c0VmUQGOcYfvB6vb826ZuJH68mwu8Y0SxeDSXNP7wKk+C+SGTtWgiISRZjwyWCuMfrE2UwA0uMP2eQWBH93ZDCkwIOxPmi1WLZgNBluDtpZYQ1O/2ugR3Oc9w3EtcsWJrdkkQbM1hhJVh1zJcgjJTCrGy4+tb8flCI3wO1D+mKz/G8UtKJcxuza8TJ2McQySSrQNfo6QFGuSR5tl1HcDAW8TJUi4lUVdMsZJR9tr4jQNc5V9Rig3MsJM+PS3K4f0ee85DgwGDTdJ6FouQrAjed/7v9YRfwvGw3/BERMhSWC7ZqCbSkd5FkWK81ndIQGWI05TEa81fByewA6RAd2vUAbZns37QyRxd5CYRg57WDiPATnTW0lmTcNgIDPw5DHRBHMTqmPKPgdVGZiu3BYvdcgvmz71p4iMlZP7q4FhPMAxzCLUpMYYQNUy0f8g32YDbzpmxSL1qRpfrnHDTEO3EtS8Qpz52QWH4sORU0Gg00bexE/dm6THDfyAU+zg3d6xQz0IdOSpvoK7Bpbt+Ee9r8+PZXvOkCx7d+PH7ZkNZm7n9pNcME6HYKkHnrN+1OlGcPLGKu6bkCZo9W8/m4eJk9dI6OiE5XCL0CPgv/cR+IwqEhgFD/dg5Nc5A5MQJbuBq7JbyDkdftwz5hZKMu2JmxuLh+WxX1Zhl0t9fQEx+sERRvBRmrlu7ZsUr2gBNMjKJayX2mQ+oSEOlm3GDL5A+ZRAyM7LJFplnTW5PMpex0DDcNwlpZ4BpLsD99eQqMyq8MMuNLQSLhWFsZWka7G7MMg1LPQz8EZMlBfXMu38IXTLUVx2e48cvg6Fw971kqR22VMaNlj/bDJzS77pJ+d/d9k2+4c0NcR42ho6f9iiurzxRJTRfO1/zS3PkyLYBkYrlYM4SUZ4KV6ACT0gaR8p5VJRpkcY4DfDsrPBlnanoh+BcyRqsiEF81bPx2BZzUgxAYu3ObWot22uDGI5smMYKZcbWzjt3jsbsIMBzbGqiNWXI9MgoVtq4GKsKH5yV+kPS+kpQBn6VrZak1XUPPw40mJvH7fSHZ1jwePE8BUj/eXa09weJqGKB8cjATOkIZGGXWC4dVKKJgpKTvHHhJ7MHAyxSw2yd04wAgHvdiwZ8zq+bZ9EoDrVI21wcLgoJQ/x83MLQmcQGaMzoPTq1cyQJHJTYksqm7UYw4Jv3yXBGABnRyqfDK7eV5yBq/h5mz1ic58tht2gX/0/tveuqO8os5ZzyuSbArwV2fEJDEbWQmFi+k2dGpW3E2AYBIsFLP7diiHDSSU+ZStrYQxXVFZJ9LR0SebfZLwbXeEJl608cuhsWbc6xQe3UvvX40DwNZXbippYjFbC53qA58uXnWn20DHEI36BJ+gyNcm2zLM1cTLb9hNnkUHljCpFP8eA1yxT4PLiL1OoRp2DWOC/y1Xv5HsJcd9iVqK6zM5pWnOFaO5mGxFLbxQympCvCCMmZvhzJQ+iNnOJ3odqUVDp4IPlG54kGw/GPyuDXgK8mWYCRD62x/Y9Xk3DioENAQuXJXoRr9SzN32dTqndGxKzpN+qqqpnlKv0nXHpf10gHkh7BCO4jV5YwQbwVzp5bOAfDPHmVAGGRMpCJ9dWl17IoJ0K6IF2a1+AYz/Tc9LHKALKRBjHASr0+T8PZRL0iIAY21/CXEZOzgrk9+PP4W2V4fbLNg10fTSBDmWhr34YegVUCFWh+ceNVShaa16prHYrr1VgmB8wkTIXW5M9uNWMSKVBot6svgUtZo2x3UWiSxf1VbpgQZayR/9QWM4Sh+bn2ViB04rdFViAuvl8Y4aX6FfbUIOcmhBSG273BnLjF4tAo0IuVPwP3u4VsgqoIlos292waUe0S+bxQt4e6rY9evtgRakwszq+OWkhRp8a56iKw/NGn9RPfE4emff916Tpd4UE5YGCe5kPqQ22FP22RAAMI/oNHbzZmUScukb2cRnJC1AX42jBjaKaabyNmI3bgfKAntvhp/c+oRUCmefCZn63XwLfxKPXycEDT2TcBSfrshlj7ftTYwVEOqO2aq7SEgSpuxtkloWYDE9EX0uFE6Eg5hDJOaWz4scUXNx0JgiSf6NiWG6B+XWBTQxwyWfMpM0lhnHciCbjI8b9l4327AGHZUoSjr+yPPuu1VNsRf52royU3sjyAI6bOF+NAVAVBR0H1Kw47LB6MuuK95vPQkRLUGjunfy44G+oTlxn9+5K5ACkWbYMr8lB+qCy60U810R07GjeRiAUmt1hVfakFIYA+8f44+gkTIPUaG00mY6YPjbfSylYKRCAzGOa2nuCk9dMwXTiLn+tf34oXHGd+1TeDw1kOUL34iPFDNUoXv40MD9MWEiGitsFUzmBddWOhs06mcz9K0biazg56iGm4QnOSr4Ek4iZfA0QXBVKYRoRCn3pc7ZeQOZY6F+54njCUew9Q8CQktSqti2oDyRnXsF1QiT35CmwjaxEDhNbo1yqyziw+uq4P4Dz2kPDSfGbwOPOW9+nt92Qq5YXxYlO7rIWmTjgvyG7kLJMTQAdbyWegMF9fAiMHR3B0tnxdxn/ocMpbfiTKPBGF9T2e6nTfeUXOevRVGFzprt5ttlaO+sIEzkvKZ632M4CfZh8ai8SbIYNEsg9dSn67AZqnxGEWpyLSnHemaBrdD3feMgl3iGuYvyBnDLaLDI6dsY9O4hfiepIwfARJg2mxX5unyOYt9bWN1KE7k9/M7vbeDGTkk/ivrPBdCcwWGAcOzOWj4VE7ZNvdX3cwOYpWYT9gemP8cNRCcbJF5jYZIPQj/7qbHbahRlE/Zf7HAI/UIQFQIij0CUq6auiuFEQFDtyZlgemfOeNq1ilCUQewrl0EWm0IoF3S8Ii2y1RhpfOXthiy+rodLt0dNbwgVFazcd+0rh4oO4XtHpX5IwazoLb61HhpUxP00o+5ywDUUy8Bs53C60Jc2fLw6AkJcct5PVmEf844w1rvekMTkvllmzPhfq/h7mu7HzcZ4rkRwpKojOjwYGwWg6Xb3W7IULvB1oTlLLNxggPHJpOvGg3pQ3kYBzPnwIzrbDasAyD3mbCOw+RaVlFRUbkqoGyE4VZBNCVxaUZk+q86kcReWKM46mbVzE/N0Fz/z48QpHJV1TAMY0LEL27E29oDvcYroiBDk/ijkm+29Hm0TSKV00cK+ORStvn1Dcvhry6QBfnm/Q9QYfOIyLPyZ94BQH8PicexW/pGEU386UqmWuBkwBnLjLuJ3Yvg5j7fCC1EBpihVzvOLFW6l+DTVxQhyKEXkBGp5axfR6OOepl4OcMjK2vSNO7FXUXJMJq8BVeRLwx/Im7RNl9R5WBUuanPTqNFhkc9tOGdNGEzyC32L8NRC9EuIhzZNDJNtx8L9DcrmLpzC1BMIJTP+s2dYSR8uLP6sZG/mogw4lLzkvp/AaXvZCx39H4fzZ3e5YWXB2J1I+oyxu7+jvN7+Rjm+tx3IUbHXkvJW8rsuFGOHGyI53DxS+bHzxxSodG5jLQLANS5E4/eXDf8gs9DRhtS2CgbUKNKoOi5vYA/UcCPTCPpA52AYxbqtE2+56YMYN85yQjCGSwzMOYE4RDWuJEFnF0ZWDQox8sM1AGfXCEyRnOedOIHFEIIPNOz4G4Q8GuYfpODOdUcAxh4s6RNKBEDWgssoCGc43sya7Gsw5hddXl66DowXPwmsEB29sjRI3E4MpMIZ2tgHQFucGpjIu8yYrgphXe+b+jJoLLsVh+FO4R/cTkNEMEpp4H9coVJueNj7MPaGsk7i/3WFnOXUYe99Gz1RpOGMIjZ9xrJ6nQlg6kjGhZ2yhsprhDPAKD2YNAYRUnj8QtagOUzA0mkqM2DhzJXvFAiOeFiK5GgahwdwCsIjmBnKgN8n7pwuR/FkBCS4XEO9MS/e0uSv6iOhMZMglx8tXfqDGUsxcnAI0k6N7LMhsjaBogtHL8hPer1SVZUa6elfJE9xbyP3o/6gLdNfz9zdjuL3c8c4NPAbBROtGO82982LFtsPA3CgPqpBSJhljHFZUz3nn73wXOAyndY1xbhiQkU/hYBcJNtdu1j/9mPfXZvjczUkrStY29Z4R6oFQqrEkGAZLOc0tMEKf9fSZWROOFmswMA8exaSFUWJovCy05Jb+kWbFNwmcW1oZXaeYc3Q7WoN2sSZVNo2InaxceczlptZeqnJgrBif4t8+2XT1V5O1H6gshW1p8Nul4PYLLo+qmoqgGt+H1wbLPtm/S+TjL4cyRnu+9Z8N6Sqnj+lLmGM+j4aI3wuLga2wkduAumvV+Q+ypkc3lC7kShX4q/DNXM78Ufi3DK+ZAp0s/tIGtJBj8rT4su/W1qwqFxb2eOfKlONnSbtYCWyP3sxAhcSNIHLMgIN/DROEHp/5jRNTZqY9tlblVpQYqjTfjsJUEUUoclaUjwCun5Qr50umvUo3MbxZ7mWZX+qjj+8u+7AfXWv9yy5+A1D173mPUW2aoQWK19+U9wsAQMxyFwwpfcadazzEllEB3LNnrr+6WBC5C0GgJAko6kc7sLZADTpmEpU9e4dD0DI1YtxYFkGy7cvZLmISvakOSC8/z6SAEJYIsf9HfQbgN+v6gJwMYOadeLQmFaqhWW1xJxnDthDLwjWua6tUsQslo0qtSp2wmcHqiflvg8O0d9xmETp+1hRvVdzdhShqAuNptWlQuwcppOzq0/dAdQ61Mvs1U89EghBi7axrGpvkUhcHSIBDhAoQk/R9TPeEZpDs2IQBUiAD4Td6GasFYUHarCed4IdSCgoRv4SBUPAfFkBTUT0SdPCVYtnuPCAdpxWT6MFgFAAAAA';   // thẻ VietQR của chủ mod, ĐÃ CẮT phần tên và số tài khoản
  const DISCORD = 'https://discord.com/channels/1558849526528221196/1578112086309871746';
  const VINH_DANH = [['🥇', 'Lê Kim Phước Tín', '✦ Hộ đạo đệ nhất ✦', 1], ['🥈', 'Dương Đức Thắng', 'Hộ đạo'], ['🎗', 'Ẩn danh', 'Một đạo hữu giấu tên'], ['🥉', 'Nguyễn Minh Quyền', 'Hộ đạo']];   // 4.4: bảng vinh danh (thứ tự do chủ mod chốt)
  const HORIZON = 20;            // dự đoán đấu giá trong 20 năm tới (máy yếu quét ~10 giây lần đầu, chạy nền từng mẩu)
  const REMIND = 1;              // nhắc khi còn ≤ 1 năm
  const SOURCE_LABEL = { enemy: 'Quái rơi', enemy_rare: 'Quái rơi (hiếm)', beast_clan: 'Tộc yêu rơi', enemy_family: 'Họ quái rơi',
    loot: 'Bảng rơi trận', loot_rare: 'Rơi hiếm sau trận', encounter: 'Sự kiện', encounter_rare: 'Sự kiện (hiếm)', shelf: 'Cửa hàng / Đấu giá',
    recipe: 'Luyện chế', sect_treasury: 'Bảo khố tông môn', forage: 'Hái lượm', special: 'Cơ duyên đặc biệt' };
  const DP_ICON = { dao_lu: '💞', con: '👶', tri_ky: '🫶', ket_nghia: '🍶', bang_huu: '🤝', su_phu: '🧓', quen_biet: '🙂', doi_thu: '⚔️', hiem_khich: '😠', ke_thu: '☠️', tu_thu: '💀', phan_boi: '🐍', _than: '🏮', _thu: '🗡️', _all: '📜' };
  // tên danh phận lấy đúng chữ game dùng (màn Nhân mạch)
  const DANH_PHAN = [['dao_lu', 'Đạo lữ'], ['con', 'Con cái'], ['tri_ky', 'Tri kỷ'], ['ket_nghia', 'Huynh đệ kết nghĩa'], ['bang_huu', 'Bằng hữu'], ['su_phu', 'Sư phụ'], ['de_tu', 'Đồ đệ'], ['chau', 'Cháu'], ['quen_biet', 'Quen biết'],
    ['doi_thu', 'Đối thủ'], ['hiem_khich', 'Hiềm khích'], ['ke_thu', 'Kẻ thù'], ['tu_thu', 'Tử thù'], ['phan_boi', 'Kẻ phản bội']];
  const BAD = new Set(['ke_thu', 'hiem_khich', 'doi_thu', 'tu_thu', 'phan_boi']);

  let TT = null; let MOD = null;
  const ERR = []; const ACT = []; const DISABLED = {}; const ERRN = {}; let LOI_BAO = false;
  let CD_CUR = null; let CD_HIT = () => {};   // 4.4.4: cầu dao — tính năng đang chạy + bộ đếm lỗi
  const safe = (f, d) => { try { return f(); } catch (e) { note(e); return d; } };
  const note = (e) => { const m = String((e && e.message) || e).slice(0, 300); try { window.__HTT_LOI && window.__HTT_LOI('mod', e); } catch (_) { /* bỏ qua */ } if (CD_CUR) { try { CD_HIT(CD_CUR, e); } catch (_) { /* bỏ qua */ } } if (ERR.some((x) => x.m === m)) return; ERR.push({ t: new Date().toISOString(), m, st: String((e && e.stack) || '').split('\n').slice(0, 6).join(' | ').slice(0, 900), tab: (typeof CFG !== 'undefined' && CFG.tab) || '' }); if (ERR.length > 40) ERR.shift(); };
  const act = (x) => { ACT.push(new Date().toISOString().slice(11, 19) + ' ' + x); if (ACT.length > 60) ACT.shift(); };
  // 4.3: cho báo lỗi (KHUNG) đọc thêm: mục đang mở, chế độ máy, 10 thao tác gần nhất — không có thông tin cá nhân
  window.__HTT_MUC = () => (WIN.el ? 'mở: ' + (CFG.nhom || '?') + '/' + (CFG.sub['g_' + CFG.nhom] || '?') : 'khung đóng');
  window.__HTT_CHITIET = () => 'Đang ' + window.__HTT_MUC() + ' · chế độ nhẹ ' + (CFG.nhe ? 'bật' : 'tắt') + ' · Hé lộ ' + (CFG.heLo ? 'bật' : 'tắt') + (Object.keys(CFG.tat || {}).length ? ' · đang tắt: ' + Object.keys(CFG.tat).map((k) => k + (CFG.tat[k].tu ? '(tự)' : '')).join(',') : '') + (safe(() => modDoiLuat(), '') ? ' · mod đổi luật: ' + modDoiLuat() : '') + ' · tự săn ' + (AUTO.on ? 'đang chạy' : 'tắt');
  window.__HTT_SANLOG = () => (AUTO.log || []).slice(0, 40).reverse().map((x) => String(x && x.t || x).slice(0, 110)).join('\n');   /* 4.6.1: đọc nhật ký săn khi báo lỗi */
  window.__HTT_THAOTAC = () => ACT.slice(-10).map((x) => '· ' + String(x).slice(0, 70)).join('\n');
  const lsGet = (k, d) => { try { const v = localStorage.getItem(LS + k); return v ? JSON.parse(v) : d; } catch (_) { return d; } };
  const lsSet = (k, v) => { try { localStorage.setItem(LS + k, JSON.stringify(v)); } catch (_) { /* đầy bộ nhớ: bỏ qua */ } };
  const CFG = Object.assign({ tanThu: 'tu_dong', watch: [], tabs: null, tabsVer: 3, sub: {}, cuon: {}, size: 'm', phim: 'f', phimVer: 4, giuKeo: 3, fabCo: 1, diToi: 'ghim', tb: { canh: true, hen: true, chin: true, tho: true, thuong: true }, loiKemSave: true, thuTu: {}, an: true, fabNghi: 'mo', nhom: '', bieuTuong: 'theo', lookVer: 2, mauIcon: 'mau', coChu: 1, matDo: 'gon', nen: 'dac', boCuc: 'duoi',
    san: { mau: { an_toan: true, ngang_suc: false, hiem: false, tu_dia: false }, dauDan: false, dungThuong: true, dungTuiDay: true, thoMin: 20, chanDuong: 3, gapBienCo: 'an_toan', chay: 'tu', toiDa: 60, uuTienTamHuyet: false },
    reroll: { lc: 1.3, theChat: '', toiDa: 200 }, dinhVi: false, cheDo: 'tan', kieuMay: 'tu', nhe: 'tu', tuDongBo: true, heLo: false, heLoKieu: 'tu', heLoMuc: 'gon', sangMap: false, map: { hen: false, canh: false, dibao: false, thu: false }, nhac: true, tab: 'tq', fab: true, fabPos: null, nhacDiBao: true, bao: 'quan', baoLoai: {}, baoVer: 0, dem: 0, loc: 0, demTuDong: false, daChao: '', winPos: null, mute: {} }, lsGet('cfg', {}));
  // gộp sâu: bản cũ đã lưu thì vẫn có đủ khóa mới
  CFG.san = Object.assign({ mau: { an_toan: true, ngang_suc: false, hiem: false, tu_dia: false }, dauDan: false, dungThuong: true, dungTuiDay: true, thoMin: 20, chanDuong: 3, gapBienCo: 'an_toan', chay: 'tu', toiDa: 60, uuTienTamHuyet: false }, CFG.san || {});
  if (CFG.san.gapBienCo === 'lui') CFG.san.gapBienCo = 'an_toan';
  /* Tông vụ: tự làm việc thường trực, việc bảng Điện nhiệm vụ, ưu tiên việc tông giao */
  CFG.tm = Object.assign({ bang: true, thuongTruc: true, uuTienTongGiao: true, giaoTaiNui: true, giaoVuotLech: true, lechMax: 0, diSu: true, hoTong: false, thuongTrucMax: 10, toiDa: 20, mayRui: true, nguongMay: 70, mayDanh: true, phatKho: 30 }, CFG.tm || {});
  CFG.cd = Object.assign({ duongMax: 3, chuaBiet: false, luiKhiManh: false, diBao: false, biCanh: false }, CFG.cd || {});   /* tm3: Tự cơ duyên */
  if (CFG.kmMau === undefined) CFG.kmMau = true;
  if (CFG.kmBamMau === undefined) CFG.kmBamMau = false;   /* tm4 (Huy): bám sát build mẫu, mặc định tắt */
  if (!(CFG.kmBamMauHs > 0)) CFG.kmBamMauHs = 0.15;   /* tm3 (Huy): build mẫu theo phái × cảnh giới làm định hướng, mặc định bật */
  if (CFG.kmTuDong === undefined) CFG.kmTuDong = true; if (CFG.kmBuildTuDong === undefined) CFG.kmBuildTuDong = true; if (CFG.kmThaoMax === undefined) CFG.kmThaoMax = 2; if (CFG.kmDuDoan === undefined) CFG.kmDuDoan = true; if (CFG.kmDuDoanXa === undefined) CFG.kmDuDoanXa = 0;   /* tm3 (Huy): chỉ tính tiệm đến kịp; 0 = đến trước khi kệ đổi (hết năm), >0 = tối đa chừng ấy năm đường */   /* tm3 (Huy): đưa hàng dự đoán của tiệm chưa mở vào build */   /* tm3 (Huy): số món tối đa được tháo cùng lúc khi thử gắn món mới / xếp lại (1–4) */ if (!Array.isArray(CFG.kmCam)) CFG.kmCam = ['item.huyet_hoa_cham'];   /* tm3 (Huy): tự xếp kinh mạch mặc định bật; Huyết Hỏa Châm là đồ ma khí */
  CFG.reroll = Object.assign({ lc: 1.3, theChat: '', toiDa: 200 }, CFG.reroll || {});
  if (Array.isArray(CFG.tabs) && (CFG.tabsVer || 1) < 2) { for (const k of ['td', 'ct']) if (!CFG.tabs.includes(k)) CFG.tabs.splice(1, 0, k); }
  if (Array.isArray(CFG.tabs) && (CFG.tabsVer || 1) < 3 && !CFG.tabs.includes('uh')) CFG.tabs.splice(Math.max(0, CFG.tabs.indexOf('gt')), 0, 'uh');
  if ((CFG.phimVer || 1) < 2) { if (['t', 'g', 'j'].includes(CFG.phim)) CFG.phim = 'f'; CFG.phimVer = 2; }
  if (CFG.phimVer < 3) CFG.phimVer = 3;
  if (CFG.phimVer < 4) { if (CFG.phim === 'q') CFG.phim = 'f'; CFG.phimVer = 4; }          // 2.0: mặc định F (ngón trỏ trái, game không dùng ở đâu)
  CFG.tb = Object.assign({ canh: true, hen: true, chin: true, tho: true, thuong: true }, CFG.tb || {});
  // 4.4.4: cầu dao từng tính năng — lỗi ≥3 lần / 1 phút thì tắt riêng tính năng đó; tự tắt thì lần mở game sau thử lại 1 lần; người chơi tắt thì giữ
  CFG.tat = Object.assign({}, CFG.tat || {}); for (const k of Object.keys(CFG.tat)) if (CFG.tat[k] && CFG.tat[k].tu) delete CFG.tat[k];
  const CD_TEN = { helo: 'Hé lộ trong sự kiện', kiem: 'Kiểm tin · Hộp tin', map: 'Vẽ lên bản đồ' }; const CD_LOI = {};
  const cdTat = (k) => !!CFG.tat[k];
  CD_HIT = (k, e) => { const now = Date.now(); const L = CD_LOI[k] = (CD_LOI[k] || []).filter((t) => now - t < 60000); L.push(now); CD_LOI[k].mod = (String((e && e.stack) || '').match(/mods\/([a-z0-9_]+)\//gi) || []).map((x) => x.split('/')[1]).find((id) => id !== ID) || CD_LOI[k].mod || '';
    if (L.length >= 3 && !CFG.tat[k]) { CFG.tat[k] = { tu: 1, mod: CD_LOI[k].mod, t: now }; try { localStorage.setItem(LS + 'cfg', JSON.stringify(CFG)); } catch (_) { /* đầy */ } if (k === 'helo') try { xoaHL(); } catch (_) { /* chưa có */ } } };
  const cdChay = (k, f) => { if (CFG.tat[k]) return undefined; const cu = CD_CUR; CD_CUR = k; try { return f(); } catch (e) { note(e); return undefined; } finally { CD_CUR = cu; } };
  const cdDat = (k, tat) => { if (tat) CFG.tat[k] = { tu: 0, t: Date.now() }; else { delete CFG.tat[k]; CD_LOI[k] = []; } try { localStorage.setItem(LS + 'cfg', JSON.stringify(CFG)); } catch (_) { /* đầy */ } };
  if ((CFG.lookVer || 1) < 3) { CFG.map = { hen: false, canh: false, dibao: false, thu: false }; CFG.sangMap = false; if (CFG.bieuTuong === 'game') CFG.bieuTuong = 'theo'; CFG.lookVer = 3; }   // 2.0: không vẽ gì lên bản đồ khi chưa bật
  if ((CFG.baoVer || 0) < 1) { CFG.tb = { canh: true, hen: true, chin: true, tho: true, thuong: true }; if (CFG.nhac === false) CFG.bao = 'tat'; CFG.baoLoai = CFG.baoLoai || {}; CFG.baoVer = 1; }   // 2.0.1: thông báo gom về Hộp tin
  if ((CFG.lookVer || 1) < 2) { if (CFG.bieuTuong === 'tm') CFG.bieuTuong = 'theo'; CFG.lookVer = 2; }
  { const SAN0 = { capMode: CFG.san.giuCap === false ? 'tat' : 'tu', capTu: null, capDen: null, boQua: {}, biVay: 'dung', xuTri: 'hoi', dichChay: 'tha', giuVung: true, vung: 3, khiVan: 'ne', boHac: true, dungKhiVan: true, mauMin: 0, dungDotPha: true, dungLT: 0 };
    for (const k in SAN0) if (CFG.san[k] === undefined) CFG.san[k] = SAN0[k];
    if (!CFG.tm.mauMig) { CFG.san.mauMin = 0; CFG.tm.mauMig = 1; } }   /* tm3 (Huy): game dự đoán thắng thì không bỏ chạy vì máu thấp; ai muốn thì tự đặt lại */
  for (const k of ['pham', 'he', 'tc']) if (!Array.isArray(CFG.reroll[k])) CFG.reroll[k] = k === 'tc' && CFG.reroll.theChat ? [CFG.reroll.theChat] : [];
  if (!CFG.reroll.heMode) CFG.reroll.heMode = 'co'; if (!CFG.reroll.tong) CFG.reroll.tong = 0;
  CFG.tabsVer = 3; CFG.sub = CFG.sub || {}; CFG.cuon = CFG.cuon || {};
  CFG.san = Object.assign({ giuCap: true, giuVung: true, vung: 3, anDan: 'nho' }, CFG.san);
  if (!CFG.san.san462) { CFG.san.san462 = 1; if (!CFG.san.xuTri || CFG.san.xuTri === 'hoi') CFG.san.xuTri = 'tha'; if (!CFG.san.soVung) CFG.san.soVung = 8; }   /* 4.6.2: thắng tu sĩ mặc định Tha mạng để rảnh tay */
  if (!CFG.san.san461) { Object.assign(CFG.san, { san461: 1, mau: { an_toan: true, ngang_suc: true, hiem: false, tu_dia: false }, capMode: 'san', khiVan: 'ne', dungThuong: true, dungTuiDay: false, dauDan: false, uuTienTamHuyet: false, dungLT: 0, toiDa: 1e9, dungDotPha: false, giuVung: true, anDan: CFG.san.anDan === 'lon' ? 'lon' : 'nho', ht: { bat: false, hai: false, dao: false, thanThuc: false, amKhi: false } }); }   /* 4.6.1: Tự Săn gọn — Xanh+Vàng, không quá yếu, bám vùng, tự chữa thương, hành tẩu tự tick */
  CFG.dan = Object.assign({ vien: true, canhBao: true, min: 2, tranDung: false, tuMua: false, giu: 3, giuLT: 200, namLT: 300, chuaBuild: true }, CFG.dan || {});   /* tm3: đan chữa thương / hồi khí huyết (khối dan_tu) */
  // 3.1.0: tu vi đầy thì chỉ cảnh báo, không dừng; trận không cho tốc chiến thì bỏ qua con đó; thêm hành tẩu (việc tại chỗ)
  if ((CFG.sanVer || 1) < 2) { CFG.san.dungDotPha = false; CFG.sanVer = 2; }
  if (!CFG.san.khongToc) CFG.san.khongToc = 'bo_qua';
  CFG.san.ht = Object.assign({ bat: true, hai: true, dao: false, thanThuc: true, amKhi: false }, CFG.san.ht || {});
  const saveCfg = () => lsSet('cfg', CFG);
  // Bền với cập nhật: game dời hàm sang module khác thì tự dò lại theo tên (ưu tiên lối chung "index" của game), nhớ kết quả, ghi vào gói đối chiếu
  const FNMAP = {}; const CPX = {};
  const doLai = (k) => { if (typeof k !== 'string' || !TT || !TT.core) return undefined; const key = '*.' + k; if (key in FNMAP) return FNMAP[key] ? FNMAP[key].v : undefined;
    let hit = null; const ix = TT.core.index; if (ix && ix[k] !== undefined) hit = { v: ix[k], m: 'index' };
    else for (const mm of Object.keys(TT.core)) { const o = TT.core[mm]; if (o && o[k] !== undefined) { hit = { v: o[k], m: mm }; break; } }
    FNMAP[key] = hit; return hit ? hit.v : undefined; };
  const C = (m) => { if (!TT || !TT.core) return {}; if (CPX[m]) return CPX[m]; const base = TT.core[m] || {};
    CPX[m] = new Proxy(base, { get(t, k) { const v = t[k]; if (v !== undefined || typeof k !== 'string' || k === 'then' || k.startsWith('__')) return v; return doLai(k); } }); return CPX[m]; };
  const fn = (m, k) => { const f = C(m)[k]; return typeof f === 'function' ? f : null; };
  const norm = (s) => String(s ?? '').normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/đ/gi, 'd').toLowerCase().trim();
  // 4.2: một cách tìm chung cho mọi ô — không dấu, đúng tên > đầu tên > đầu từ > chữ đầu (tlk) > chứa > đủ các từ > sai 1 chữ
  const sai1 = (a, b) => { if (Math.abs(a.length - b.length) > 1) return false; let i = 0, j = 0, d = 0; while (i < a.length && j < b.length) { if (a[i] === b[j]) { i++; j++; continue; } if (++d > 1) return false; if (a.length > b.length) i++; else if (b.length > a.length) j++; else { i++; j++; } } return d + (a.length - i) + (b.length - j) <= 1; };
  const khopTen = (n, q) => { if (!q) return 1; n = norm(n); q = norm(q); if (!n) return 0; if (n === q) return 7; if (n.startsWith(q)) return 6; if (n.includes(' ' + q)) return 5;
    const w = n.split(/[\s·,()\-–]+/).filter(Boolean); const qw = q.split(/\s+/).filter(Boolean);
    if (qw.length === 1 && q.length >= 2 && w.map((x) => x[0]).join('').startsWith(q)) return 4; if (n.includes(q)) return 3;
    if (qw.length > 1 && qw.every((x) => w.some((y) => y.startsWith(x)))) return 3;
    if (qw.every((x) => w.some((y) => y.startsWith(x) || (x.length >= 3 && y.length >= 3 && sai1(x, y.slice(0, Math.max(x.length, Math.min(y.length, x.length + 1)))) ) || (x.length >= 3 && sai1(x, y))))) return 1; return 0; };
  const r1 = (n) => Math.round(n * 10) / 10;
  const yrs = (n) => { n = Math.max(0, Number(n) || 0); if (n < 1 / 24) return 'chưa tới 1 tháng'; if (n < 1) return Math.max(1, Math.round(n * 12)) + ' tháng';
    if (n >= 10) return Math.round(n).toLocaleString('vi-VN') + ' năm'; let y = Math.floor(n); let m = Math.round((n - y) * 12); if (m >= 12) { y++; m = 0; } return y + ' năm' + (m ? ' ' + m + ' tháng' : ''); };
  // Cách ghi thời gian thống nhất: "còn 3 năm 6 tháng nữa mở (năm 1433)" · "đi mất khoảng 2 tháng"
  const conNua = (t, nam, viec) => (t - nam > 0 ? 'còn ' + yrs(t - nam) + ' nữa' + (viec ? ' ' + viec : '') + ' (năm ' + Math.floor(t) + ')' : null);
  const diMat = (ty) => (ty === null || ty === undefined ? '' : ty <= 0 ? 'đang ở đây' : 'đi mất khoảng ' + yrs(ty));
  const tick = () => new Promise((r) => setTimeout(r, 0));

/*@HET cau_hinh*/
/*@KHOI ctx v1*/
  // ───── Kiếp hiện tại: một bản sao ctx dùng chung tới khi state đổi (readCtx sao cả kiếp, không gọi bừa) ─────
  let CTX = null; let CTX_RUN = null;
  const runNow = () => safe(() => TT.state().run, null);
  // 4.4.1: lấy hàm game ở mọi chỗ có thể (xuất thẳng · __modPrivate · sổ vá __tuTienPatch), không ném lỗi
  const khoHam = (m, ten) => { try { const M = C(m) || {}; if (typeof M[ten] === 'function') return M[ten]; const P = M.__modPrivate; if (P && typeof P[ten] === 'function') return P[ten];
    const V = globalThis.__tuTienPatch && globalThis.__tuTienPatch['core/' + m]; if (V && typeof V[0] === 'string' && typeof V[1] === 'function') { const i = V[0].split(',').indexOf(ten); if (i >= 0) { const f = V[1]()[i]; if (typeof f === 'function') return f; } } } catch (e) { /* bỏ qua */ } return null; };
  const ctxNow = () => {
    const r = runNow(); if (!r || r.ketThuc) return null;
    if (r !== CTX_RUN) { CTX = safe(() => TT.game.readCtx(), null); CTX_RUN = r; }
    return CTX;
  };
  const seedKey = () => { const r = runNow(); return r ? String(r.seed) + '|' + String(r.namBatDau) : ''; };
  const placeName = (ctx, slot) => safe(() => ctx.world.info(slot)?.ten, null) || slot;
  const explored = (ctx, slot) => !!ctx && ctx.run.daKhamPha.includes(slot);
  const visible = (ctx, slot) => CFG.heLo || explored(ctx, slot);
  // nhớ tạm thời gian đi đường theo vị trí hiện tại (hàm game tốn thời gian khi gọi nhiều lần)
  let TY_KEY = null; let TY = new Map();
  const travelY = (ctx, slot) => { const f = fn('world/travel', 'travelYears'); if (!f) return null; if (ctx !== CTX) return safe(() => f(ctx, slot), null); const k = ctx.run.viTri + '|' + Math.floor(ctx.run.nam * 12); if (TY_KEY !== k || TY.size > 3000) { TY_KEY = k; TY = new Map(); } if (TY.has(slot)) return TY.get(slot); const y = safe(() => f(ctx, slot), null); TY.set(slot, y); return y; };
  const itemName = (ctx, id) => safe(() => ctx.content.items.get(id)?.ten, null) || id;
  // 4.3: chữ cảnh giới có màu theo đại cảnh (đậm dần, Hóa Thần ánh kim)
  const REALM_MAU = ['#6d6154', '#3f7d3a', '#22707a', '#2f5fa8', '#7a3fa0', '#a8322a'];
  const realmTag = (ten, cg) => { const c = REALM_MAU[Math.max(0, Math.min(REALM_MAU.length - 1, cg | 0))]; const s = document.createElement('span');
    s.style.cssText = 'font-weight:800;font-family:Georgia,serif;color:' + c + ((cg | 0) >= 5 ? ';text-shadow:0 0 6px rgba(212,160,23,.55)' : ''); s.textContent = ten; return s; };
  // 4.4: huy hiệu cảnh giới theo màu từng bậc; 6 = Nhân Gian Chí Tôn (Hóa Thần đại viên mãn). Chế độ nhẹ: chỉ màu, không hiệu ứng
  const huyHieu = (ten0, cg, dinh) => { const ten = String(ten0 || '').split(' ').map((w) => (w ? w.charAt(0).toUpperCase() + w.slice(1) : w)).join(' '); const k = dinh ? 6 : Math.max(0, Math.min(5, cg | 0)); const s = document.createElement('span');
    s.className = 'htt-hh htt-hh' + k + (safe(() => cheDoNhe(), false) ? '' : ' htt-hh-dong'); s.textContent = (k === 6 ? '🏔 ' : k === 5 ? '✦ ' : k === 3 ? '● ' : '') + ten + (k === 5 ? ' ✦' : '');
    if (k === 3) s.innerHTML = '<b style="color:#ffd76a">●</b> ' + String(ten).replace(/[<>&]/g, ''); return s; };
  const REALM_ID = ['pham_nhan', 'luyen_khi', 'truc_co', 'ket_dan', 'nguyen_anh', 'hoa_than']; const REALM_NGAN = ['Phàm', 'Khí', 'Cơ', 'Đan', 'Anh', 'Thần'];
  const nghiaCG = (ctx, cg) => safe(() => { const tn = ctx.content.thuatNgu; const id = REALM_ID[cg]; if (!tn || !id) return ''; const t = tn.get ? tn.get('tn.' + id) : null; return (t && t.nghia) || ''; }, '') || '';
  const modDoiLuat = () => safe(() => { const L = (TT.state().run?.mods || TT.state().meta?.mods || []).filter((m) => m && m.id && m.id !== ID); return L.length ? L.map((m) => m.id + (m.version ? ' ' + m.version : '')).join(', ') : ''; }, '') || '';   // 4.4
  // 4.4.2: giải thích lỗi cho người chơi (chỉ chạy khi mở khung Báo lỗi). Chỉ nói điều đọc được từ dòng lỗi, không đoán
  const tenMuc = (code) => { const [g, m] = String(code || '').split('/'); const G0 = GROUPS.find((x) => x.k === g); const I0 = G0 && (G0.items || []).find((x) => x.k === m); return G0 ? G0.ten + (I0 ? ' › ' + I0.ten : '') : ''; };
  const giaiLoi = (x) => { const m = String(x && x.m || ''); const mo = (m.match(/\{mở: ([^}]+)\}/) || [])[1]; const muc = mo ? tenMuc(mo) : '';
    const ngoai = [...m.matchAll(/mods\/([a-z0-9_]+)\//gi)].map((r) => r[1]).find((id) => id !== ID);
    if (ngoai) return ['🟡', 'Có thể xung đột với mod ' + ngoai + ': dòng lỗi nằm trong code của mod đó' + (muc ? ' (lúc mở ' + muc + ')' : '') + '. Thử tắt 1 trong 2 mod xem còn không.'];
    if (/dests is not defined|Can't find variable: dests|goiYTruyenTong/i.test(m)) return ['🟢', 'Gợi ý truyền tống lỗi ở 4.4.1–4.4.2. Đã vá ở 4.4.3, cập nhật là hết.'];
    if (/Không có sự kiện|realmTrip/i.test(m)) return ['🟢', 'Game bản cũ chưa có sự kiện này. Mod bỏ qua, không ảnh hưởng (đã vá ở 4.4.3).'];
    if (/before initialization|uninitialized variable|\bup is not defined|Can't find variable: up/i.test(m)) return ['🟢', 'Một mục gập vẽ sớm hơn dữ liệu' + (muc ? ' (' + muc + ')' : '') + '. Đã vá ở 4.4.3.'];
    if (/knownArrays|teleport/i.test(m)) return ['🟢', 'Gợi ý truyền tống tạm tắt: game vừa đổi cách tính. Game vẫn chơi bình thường.'];
    if (/'reduce'|\.reduce|retreatYears|be_quan/i.test(m)) return ['🟡', 'Lỗi tính thời gian bế quan' + (muc ? ' ở ' + muc : '') + '. Đã sửa ở bản mới, hãy cập nhật.'];
    if (/Cứu hộ|cuu_ho/i.test(m + ' ' + (x && x.n || ''))) return ['🔴', 'Phần tính năng của mod bị hỏng hẳn. Nên tắt mod và gửi báo lỗi ngay.'];
    if (/NetworkError|Failed to fetch|Load failed/i.test(m)) return ['🟢', 'Mạng chập chờn lúc kiểm bản mới. Không ảnh hưởng chơi.'];
    if (/QuotaExceeded|localStorage/i.test(m)) return ['🟡', 'Bộ nhớ trình duyệt đầy: mod có thể không nhớ cài đặt. Xóa bớt dữ liệu trang khác.'];
    return ['🟡', (muc ? 'Lỗi lúc mở ' + muc + ': mục này có thể hiện thiếu. ' : '') + 'Chưa rõ nguyên nhân, gửi báo lỗi giúp Mèo 🐱']; };
  window.__HTT_GIAI = (x) => { try { const g = giaiLoi(x); return g[0] + ' ' + g[1]; } catch (e) { return ''; } };
  const chuongInfo = () => safe(() => { const M = C('world/lookupTopics'); if (!M || typeof M.lookupTopics !== 'function') return null; const L = M.lookupTopics(ctxNow(), []) || []; const ob = L.filter((t) => t.group === 'obstacle');
    const rieng = ob.find((t) => t.id !== 'obstacle'); const chung = ob.find((t) => t.id === 'obstacle'); if (!rieng && !chung) return null;
    const ten = rieng ? ((String(rieng.name).match(/Mang (.+?),/) || [])[1] || 'chướng') : 'chướng'; return { ten, cach: rieng ? String(rieng.advice) : '', chung: chung ? String(chung.advice) : '' }; }, null);
  const CG_LA = (cg) => (cg | 0) > 5 || (safe(() => C('kernel/realms').CANH_GIOI_MAX, 5) ?? 5) !== 5;   // 4.4.4: mod nâng trần cảnh giới → bỏ phần đóng cứng 6 bậc, hiện đúng tên game
  const changDuong = (cgNay, dinh) => { const w = el('div', 'display:flex;align-items:flex-start;gap:0;margin-top:7px;flex-wrap:nowrap;overflow:hidden');
    const col = (dot, lab, mau) => { const c = el('div', 'display:flex;flex-direction:column;align-items:center;gap:2px;flex:1 1 0;min-width:0'); c.append(dot, el('div', 'font-size:9.5px;line-height:1.1;color:' + mau + ';white-space:nowrap', lab)); return c; };
    const ln = () => el('div', 'flex:0 0 6px;height:1.5px;background:#cdb994;margin-top:5px');
    for (let i = 0; i <= 5; i++) { const m = REALM_MAU[i]; const qua = dinh || i < cgNay + 1; const toi = !dinh && i === cgNay + 1;
      const d = el('span', 'width:10px;height:10px;border-radius:50%;border:1.5px solid ' + m + ';background:' + (qua ? m : '#fff') + (toi ? ';box-shadow:0 0 0 3px rgba(232,185,58,.45)' : ''));
      w.append(col(d, REALM_NGAN[i], qua || toi ? m : '#a99b86')); w.append(ln()); }
    w.append(col(el('span', 'font-size:11px;line-height:10px', '🏔'), 'Chí Tôn', dinh ? '#b07d16' : '#a99b86')); return w; };
  const realmName = (cg, tieu) => safe(() => fn('kernel/realms', 'tenCanhGioi')(cg, tieu), null) || ('Cảnh giới ' + cg);

/*@HET ctx*/
/*@KHOI tu_kiem v1*/
  // ───── Tự kiểm: mỗi phần cần những hàm nào; thiếu thì riêng phần đó tắt ─────
  const NEEDS = {
    hen: [['world/the_gioi', 'knownWaits'], ['world/the_gioi', 'henKeTiep'], ['encounter/director', 'fadingNodes']],
    lich: [['world/the_gioi', 'knownWaits'], ['world/the_gioi', 'henKeTiep']],
    do: [['content/itemSources', 'itemSources']],
    canh: [['encounter/auction', 'buildAuction'], ['encounter/auction', 'periodKey'], ['encounter/director', 'matchesPlace'], ['content/itemSources', 'itemSources']],
    dibao: [['progress/relics', 'relicTakenFlag'], ['encounter/director', 'isRelicSource']],
    nm: [],
    dh: [['encounter/director', 'matchesPlace']],
    tq: [['character/character', 'thoNguyenToiDa']],
    cc: [], nk: [], gd: [],
    uh: [],
  };
  const missing = (part) => (NEEDS[part] || []).filter(([m, k]) => !fn(m, k)).map(([m, k]) => m + '.' + k);

/*@HET tu_kiem*/
/*@KHOI so_hen v1*/
  // ───── SỔ HẸN ─────
  // 4.2: lịch hẹn từng nơi tính dần (mỗi lượt ≤ 6 ms), nhớ kết quả; chỉ tính lại nơi đã tới hẹn hoặc quá 1 năm
  const HEN_C = { seed: '', m: new Map(), q: [], qs: new Set(), chay: 0 };
  const henTinh = (ctx, slot) => { const kw = fn('world/the_gioi', 'knownWaits'); const hk = fn('world/the_gioi', 'henKeTiep'); const items = [];
    if (kw) for (const w of safe(() => kw(ctx, slot), []) || []) items.push({ ten: w.ten, slot, hen: w.hen, loai: 'hen', biet: true });
    if (hk) { const h = safe(() => hk(ctx, slot), null); if (h) items.push({ ten: h.def.ten || h.def.id, slot, hen: h.hen, loai: 'the_cuc', biet: true, key: h.def.id + '@' + slot }); }
    let next = Infinity; for (const x of items) if (typeof x.hen === 'number' && x.hen < next) next = x.hen;
    HEN_C.m.set(slot, { at: ctx.run.nam, items, next }); };
  const henChay = (ctx, ms) => { const t0 = performance.now(); while (HEN_C.q.length && performance.now() - t0 < ms) { const sl = HEN_C.q.shift(); HEN_C.qs.delete(sl); henTinh(ctx, sl); }
    if (HEN_C.q.length && !HEN_C.chay) { HEN_C.chay = 1; const tiep = () => { HEN_C.chay = 0; const c = ctxNow(); if (c && !document.hidden) henChay(c, 6); else if (HEN_C.q.length) { HEN_C.chay = 1; setTimeout(tiep, 1500); } };
      (window.requestIdleCallback ? (f) => requestIdleCallback(f, { timeout: 1500 }) : (f) => setTimeout(f, 60))(tiep); } };
  function henSlots(ctx) { const run = ctx.run; const nam = run.nam; const sk = safe(seedKey, '');
    if (sk !== HEN_C.seed) { HEN_C.seed = sk; HEN_C.m.clear(); HEN_C.q.length = 0; HEN_C.qs.clear(); }
    if (!fn('world/the_gioi', 'knownWaits') && !fn('world/the_gioi', 'henKeTiep')) return [];
    for (const slot of run.daKhamPha || []) { const e = HEN_C.m.get(slot); if ((!e || nam >= e.next || nam - e.at >= 1 || e.at > nam) && !HEN_C.qs.has(slot)) { HEN_C.qs.add(slot); HEN_C.q.push(slot); } }
    henChay(ctx, 6); const out = []; for (const e of HEN_C.m.values()) for (const x of e.items) out.push(x); return out; }
  function buildHen(ctx) {
    const run = ctx.run; const nam = run.nam; const out = []; const seen = new Set();
    const add = (e) => { const k = e.key || (e.ten + '|' + e.slot + '|' + Math.round(e.hen * 10)); if (seen.has(k)) return; seen.add(k); out.push(e); };
    for (const e of henSlots(ctx)) add(e);
    const fade = fn('encounter/director', 'fadingNodes');
    if (fade) for (const f of safe(() => fade(ctx, 50), []) || []) add({ ten: f.ten + ' (sắp tắt)', slot: f.slot, hen: nam + f.remaining, loai: 'co_duyen', biet: true });
    for (const l of run.log || []) if (l && l.key && typeof l.expiresAt === 'number' && l.expiresAt > nam) {
      const ten = String(l.text || '').replace(/,? ?còn [\d.,]+ năm\.?/, '').replace(/[\u0002\u0003]/g, '').slice(0, 80);
      add({ ten, slot: l.slot || null, hen: l.expiresAt, loai: l.key.startsWith('realm:') ? 'bi_canh' : 'co_duyen', biet: true, key: l.key });
    }
    for (const v of run.viecNhan || []) if (v && typeof v.hetHanNam === 'number') add({ ten: 'Việc nhận: ' + String(v.ten || '').replace(/[\u0002\u0003]/g, ''), slot: v.slot, hen: v.hetHanNam, loai: 'viec', biet: true });
    if (CFG.heLo) {
      for (const d of run.theGioi?.dangDien || []) if (d.denNam > nam) {
        const def = ctx.content.theCuc.get(d.id);
        add({ ten: (def?.ten || d.id) + ' (đang diễn)', slot: d.slot, hen: d.denNam, loai: 'the_cuc', biet: !!d.daBiet, key: 'dd:' + d.id + '@' + d.slot });
      }
      for (const [k, y] of Object.entries(run.theGioi?.lich || {})) if (y > nam && y - nam <= 15) {
        const [id, slot] = k.split('@'); const def = ctx.content.theCuc.get(id);
        add({ ten: (def?.ten || id) + ' (bắt đầu)', slot, hen: y, loai: 'the_cuc', biet: false, key: id + '@' + slot });
      }
      for (const n of Object.values(run.nodes || {})) if (n && n.encounter && typeof n.hetHanNam === 'number' && n.hetHanNam > nam) {
        const e = ctx.content.encounters.get(n.encounter);
        add({ ten: (e?.ten || n.encounter).replace(/\{[^}]*\}/g, '…') + ' (hết)', slot: n.slot, hen: n.hetHanNam, loai: 'co_duyen', biet: false });
      }
    }
    return out.filter((e) => e.hen > nam).sort((a, b) => a.hen - b.hen);
  }

/*@HET so_hen*/
/*@KHOI canh_do v1*/
  // ───── CANH ĐỒ: chỉ mục nguồn + dự đoán đấu giá (từng mẩu) ─────
  let SRC = null; let SRC_CONTENT = null;
  // Nguồn món: hàm game quét toàn bộ dữ liệu (~1,5 giây, máy yếu lâu hơn) nên chỉ dựng 1 lần lúc máy rảnh, không chặn lúc bấm
  let SRC_WARM = false;
  const srcReady = (ctx) => (SRC && SRC_CONTENT === ctx.content ? SRC : null);
  const srcWarm = (after) => { if (SRC_WARM) return; SRC_WARM = true; const go = () => { const c = ctxNow(); if (c) safe(() => srcMap(c)); SRC_WARM = false; act('dựng nguồn món xong'); DATA_VER++; safe(after || (() => {})); safe(autoSync); if (CFG.watch.length) setTimeout(() => cdChay('kiem', runChecks), 50); };
    if (window.requestIdleCallback) requestIdleCallback(go, { timeout: 2500 }); else setTimeout(go, 600); };
  const srcMap = (ctx) => {
    if (SRC && SRC_CONTENT === ctx.content) return SRC;
    const f = fn('content/itemSources', 'itemSources'); SRC = f ? safe(() => f(ctx.content), new Map()) : new Map(); SRC_CONTENT = ctx.content; return SRC;
  };
  // Với món đang canh: tập quái và sự kiện có thể mang nó (dò chữ trong nguồn của game + bảng rơi trực tiếp của quái)
  function watchIndex(ctx) {
    // 4.3: chỉ nguồn CHẮC theo đúng món: quái có món trong bảng rơi riêng (enemy), sự kiện cho món (encounter); bản hiếm ghi riêng.
    // Bảng rơi chung của cả trăm loại quái (loot, loot_rare), tộc yêu / họ quái: không báo "đang có" (luật: chắc chắn mới báo).
    const idx = new Map();
    for (const id of CFG.watch) {
      const enemies = new Set(); const enemiesHiem = new Set(); const encs = new Set(); const encsHiem = new Set(); let chung = 0;
      const sm = srcReady(ctx); if (!sm) { srcWarm(); break; }
      for (const s of sm.get(id) || []) { const k = s.kind || ''; const fr = String(s.from || '');
        if (k === 'enemy' && /^enemy\./.test(fr)) enemies.add(fr.match(/enemy\.[a-z0-9_]+/)[0]);
        else if (k === 'enemy_rare' && /^enemy\./.test(fr)) enemiesHiem.add(fr.match(/enemy\.[a-z0-9_]+/)[0]);
        else if (k === 'encounter') { for (const m of fr.match(/ev\.[a-z0-9_]+/g) || []) encs.add(m); }
        else if (k === 'encounter_rare') { for (const m of fr.match(/ev\.[a-z0-9_]+/g) || []) encsHiem.add(m); }
        else if (/^(loot|loot_rare|beast_clan|enemy_family)$/.test(k)) chung++; }
      idx.set(id, { enemies, enemiesHiem, encs, encsHiem, chung });
    }
    return idx;
  }
  // 4.3: nơi săn — quái có thể rơi món (tỉ lệ từ tableDropChances của game) + chỗ đã khám phá có đúng địa hình quái đó sống
  const SAN_MEMO = new Map(); const HIEM_EN = new Set();
  function noiSan(ctx, id, body, srcs) {
    const ct = ctx.content; const key = id + '|' + ctx.run.daKhamPha.length;
    let L = SAN_MEMO.get(key);
    if (!L) { const ens = new Set(); for (const x of srcs.get(id) || []) if ((x.kind === 'enemy' || x.kind === 'enemy_rare') && /^enemy\./.test(String(x.from || ''))) { ens.add(String(x.from).match(/enemy\.[a-z0-9_]+/)[0]); if (x.kind === 'enemy_rare') HIEM_EN.add(id + '|' + String(x.from).match(/enemy\.[a-z0-9_]+/)[0]); }   // 4.3: chỉ quái có món trong bảng rơi riêng
      const tdc = fn('combat/loot', 'tableDropChances'); const nvCg = ctx.run.nhanVat.canhGioi || 0;
      L = [...ens].map((eid) => ct.enemies.get(eid)).filter(Boolean).sort((p, q) => Math.abs((p.canh_gioi || 0) - nvCg) - Math.abs((q.canh_gioi || 0) - nvCg)).slice(0, 5).map((en) => {
        let pc = tdc ? safe(() => tdc(ct, en).get(id), null) : null;
        if (!(pc > 0)) for (const r of en.roi || []) { if (r && r.add_item === id) { pc = typeof r.if?.ngau_nhien === 'number' ? r.if.ngau_nhien : 1; break; } if (r && r.roi_quy === id) HIEM_EN.add(id + '|' + en.id); }   // rơi riêng của quái (game ghi trong en.roi)
        const slots = (en.dia_hinh || []).length ? ctx.run.daKhamPha.filter((sl) => safe(() => ctx.world.info(sl).diaHinh.some((d) => en.dia_hinh.includes(d)), false)).map((sl) => ({ sl, y: travelY(ctx, sl) })).filter((x) => x.y !== null && x.y !== undefined).sort((p, q) => p.y - q.y).slice(0, 2) : [];
        return { en, pc, slots }; });
      if (SAN_MEMO.size > 40) SAN_MEMO.clear(); SAN_MEMO.set(key, L); }
    if (!L.length) return;
    body.append(el('div', S.sub + ';font-weight:700', '⚔️ Nơi săn (quái rơi món):'));
    for (const x of L) { const t = x.en.ten + ' · ' + realmName(x.en.canh_gioi || 0, 0).replace(/ Sơ kỳ$/, '') + (typeof x.pc === 'number' && x.pc > 0 ? ' · rơi ~' + (x.pc < 0.01 ? '<1' : Math.round(x.pc * 100)) + '%/trận' : HIEM_EN.has(id + '|' + x.en.id) ? ' · rơi hiếm' : '');
      if (!x.slots.length) { body.append(el('div', S.sub, '· ' + t + ((x.en.dia_hinh || []).length ? ' · chưa khám phá chỗ đúng địa hình' : ' · gặp qua sự kiện'))); continue; }
      for (const z of x.slots) body.append(line('· ' + t + ' · ' + placeName(ctx, z.sl) + ' · ' + diMat(z.y), goBtn(ctx, z.sl))); }
  }
  function nodeHits(ctx) {
    const hits = []; const idx = watchIndex(ctx); if (!idx.size) return hits;
    for (const n of Object.values(ctx.run.nodes || {})) {
      if (!n || !n.encounter || (n.hetHanNam !== undefined && n.hetHanNam <= ctx.run.nam)) continue;
      const vals = Object.values(n.vars || {}).filter((v) => typeof v === 'string');
      for (const [id, s] of idx) {
        const why = vals.includes(id) ? 'mang theo món' : s.encs.has(n.encounter) ? 'sự kiện cho món' : vals.some((v) => s.enemies.has(v)) ? 'quái rơi món' : s.encsHiem.has(n.encounter) ? 'sự kiện hiếm khi cho món' : vals.some((v) => s.enemiesHiem.has(v)) ? 'quái rơi hiếm' : null;
        const chac = why === 'mang theo món' || why === 'sự kiện cho món' || why === 'quái rơi món';
        if (why && (visible(ctx, n.slot) || ctx.run.daKhamPha.includes(n.slot))) hits.push({ id, slot: n.slot, why, chac, het: n.hetHanNam, enc: n.encounter });
      }
    }
    return hits;
  }
  // Dự đoán đấu giá: danh mục sinh từ chuỗi cố định seed|nơi|dau_gia|kỳ, nên tính trước được; kết quả để trong bộ nhớ theo kiếp.
  const AUC = { seed: '', cache: new Map(), busy: false, done: 0, total: 0, at: 0, places: null, sig: '' };
  function auctionPlaces(ctx) {
    if (AUC.places && AUC.seed === seedKey()) return AUC.places;
    const D = C('encounter/director'); const encs = [...ctx.content.encounters.values()].filter((e) => e.dau_gia && e.dau_gia.chu_ky_nam);
    const list = [];
    for (const s of safe(() => ctx.world.slotsNear(ctx.run.viTri, 1e9), []) || []) for (const e of encs) if ((() => { try { return D.matchesPlace(ctx, e, s.id); } catch (e2) { return false; } })()) list.push({ slot: s.id, enc: e.id, cyc: e.dau_gia.chu_ky_nam });
    AUC.places = list; return list;
  }
  function grandKeys(ctx) { // đại hội đấu giá: theo thế cục, kỳ = năm bắt đầu
    const out = []; const run = ctx.run; const nam = run.nam;
    const defs = [...ctx.content.theCuc.values()].filter((t) => (t.encounter || []).some((id) => ctx.content.encounters.get(id)?.dau_gia));
    for (const t of defs) {
      const enc = (t.encounter || []).find((id) => ctx.content.encounters.get(id)?.dau_gia);
      for (const d of run.theGioi?.dangDien || []) if (d.id === t.id && d.denNam > nam) out.push({ slot: d.slot, enc, key: d.tuNam, nam: d.tuNam, den: d.denNam, biet: !!d.daBiet });
      for (const [k, y] of Object.entries(run.theGioi?.lich || {})) { const [id, slot] = k.split('@'); if (id === t.id && y > nam && y - nam <= HORIZON) out.push({ slot, enc, key: y, nam: y, biet: false }); }
    }
    return out;
  }
  async function scanAuctions(onStep) {
    const ctx0 = ctxNow(); if (!ctx0 || AUC.busy || !CFG.watch.length) return;
    if (missing('canh').length) return;
    AUC.busy = true;
    try {
      if (AUC.seed !== seedKey()) { AUC.seed = seedKey(); AUC.cache.clear(); AUC.places = null; }
      const A = C('encounter/auction'); const ctx = ctx0; const nam = ctx.run.nam;
      const jobs = [];
      for (const p of auctionPlaces(ctx)) {
        if (!visible(ctx, p.slot)) continue;
        const e = ctx.content.encounters.get(p.enc);
        let k = safe(() => A.periodKey(ctx, e, { slot: p.slot }), null); if (typeof k !== 'number') continue;
        for (; k <= nam + HORIZON; k += p.cyc) jobs.push({ slot: p.slot, enc: p.enc, key: k, nam: k, kind: 'dau_gia' });
      }
      for (const g of grandKeys(ctx)) if (CFG.heLo || g.biet) jobs.push({ ...g, kind: 'dai_hoi' });
      jobs.sort((x, y) => x.nam - y.nam);   // kỳ gần trước: kết quả sát ngày hiện ra sớm
      AUC.total = jobs.length; AUC.done = 0; let t0 = performance.now();
      for (const j of jobs) {
        const ck = j.slot + '|' + j.enc + '|' + j.key;
        if (!AUC.cache.has(ck)) {
          const e = ctx.content.encounters.get(j.enc);
          const b = safe(() => A.buildAuction(ctx, e, { slot: j.slot }, j.key), null);
          AUC.cache.set(ck, { ...j, lots: b ? b.lots.map((l) => l.itemId) : [] });
        }
        AUC.done++;
        if (performance.now() - t0 > 12) { if (onStep) onStep(); await tick(); t0 = performance.now(); if (seedKey() !== AUC.seed) break; }
      }
      AUC.at = nam; AUC.sig = watchSig();
    } finally { AUC.busy = false; if (onStep) onStep(); }
  }
  function auctionHits(ctx) {
    const out = []; const nam = ctx.run.nam; const w = new Set(CFG.watch);
    for (const v of AUC.cache.values()) if (v.nam + 1 > nam) for (const id of v.lots) if (w.has(id)) out.push({ id, slot: v.slot, nam: v.nam, kind: v.kind });
    return out.sort((a, b) => a.nam - b.nam);
  }

/*@HET canh_do*/
/*@KHOI di_bao v1*/
  // ───── DỊ BẢO: theo đúng luật game (encounter/director): mỗi nơi có dị bảo cố định bắt đầu đếm từ lần đầu ghé
  // (relicWaitSince), hết hồi (hoi_chieu_nam) thì đếm tiếp; đủ RELIC_WAIT_GUARANTEE năm là lần làm mới sự kiện kế tiếp chắc chắn có.
  // Sự kiện ở một nơi chỉ làm mới khi ghé lại và đã qua 5 năm từ lần làm mới trước (namLamMoi).
  const REFRESH = 5;
  let DD = null;
  const ddSlot = (ctx, ddId) => {
    if (!DD) { DD = new Map(); for (const s of safe(() => ctx.world.slotsNear(ctx.run.viTri, 1e9), []) || []) if (s.dia_danh) DD.set(s.dia_danh, s.id); }
    return DD.get(ddId) || null;
  };
  function relicPlace(ctx, e, slot) {
    const run = ctx.run; const nam = run.nam; const nv = run.nhanVat; const B = C('balance/encounter');
    const GUAR = Number(B.RELIC_WAIT_GUARANTEE) || 300;
    const ns = run.noiChon?.[slot]; const since = ns?.relicWaitSince?.[e.id];
    const lim = e.limits?.hoi_chieu_nam || 0; const h = run.history?.[e.id]; const cdEnd = h && lim ? h.namCuoi + lim : null;
    const base = since === undefined ? null : Math.max(since, cdEnd ?? -Infinity);
    const guar = base === null ? null : base + GUAR;
    const node = Object.values(run.nodes || {}).find((n) => n && n.encounter === e.id && n.slot === slot);
    const inPlace = !!ns?.suKien?.includes(e.id);
    const refreshAt = typeof ns?.namLamMoi === 'number' ? ns.namLamMoi + REFRESH : null;
    const gate = Array.isArray(e.tags?.canh_gioi) ? e.tags.canh_gioi[0] : null;
    let st; let text; let when = null; let until = null;
    if (node) { st = 'dang_mo'; until = node.hetHanNam ?? null; text = 'Đang mở trên bản đồ' + (until ? ' · ' + (conNua(until, nam, 'đóng') || 'sắp đóng') : ''); }
    else if (inPlace) { st = 'cho_san'; until = refreshAt; text = 'Đang chờ sẵn ở nơi này: tới là gặp' + (refreshAt ? (refreshAt > nam ? ' · giữ tới khi nơi này làm mới, ' + conNua(refreshAt, nam) : ' · đã tới lúc nơi này làm mới, ghé lại game sẽ xét lại') : ''); }
    else if (gate !== null && nv.canhGioi < gate) { st = 'khoa'; text = 'Chưa đủ điều kiện · cần ' + realmName(gate, 0).replace(/ Sơ kỳ$/, '') + ' mới xuất hiện'; when = guar; }
    else if (cdEnd !== null && cdEnd > nam) { st = 'hoi'; when = guar; text = 'Đang hồi · ' + conNua(cdEnd, nam, 'hết hồi') + (guar ? ' · chắc chắn có khi ghé từ năm ' + Math.floor(guar) : ''); }
    else if (since === undefined) { st = 'chua_ghe'; text = 'Chưa ghé · ghé 1 lần để bắt đầu đếm, sau ' + GUAR + ' năm chắc chắn có (đi sớm đỡ phải chờ)'; }
    else if (guar <= nam) { st = 'chac'; when = guar; text = 'Đủ ' + GUAR + ' năm chờ: ' + (refreshAt && refreshAt > nam ? 'ghé sau khi nơi này làm mới, ' + conNua(refreshAt, nam) : 'ghé ngay') + ' là chắc chắn có'; }
    else { st = 'dem'; when = guar; text = 'Chắc chắn có khi ghé · ' + conNua(guar, nam) + '; trước đó có thể ra sớm nếu may'; }
    return { slot, enc: e.id, encTen: e.ten, st, text, when, until, refreshAt, known: explored(ctx, slot) };
  }
  let RELIC_SRC = null; let RELIC_CONTENT = null;
  function relicSources(ctx) {
    if (RELIC_SRC && RELIC_CONTENT === ctx.content) return RELIC_SRC;
    const isSrc = fn('encounter/director', 'isRelicSource'); const byFlag = new Map();
    for (const e of ctx.content.encounters.values()) { if (!safe(() => isSrc(e), false)) continue; const nf = e.requires?.not_flag; for (const f of (Array.isArray(nf) ? nf : [nf])) if (typeof f === 'string' && f.startsWith('di_bao_xong_')) { if (!byFlag.has(f)) byFlag.set(f, []); byFlag.get(f).push(e); } }
    RELIC_SRC = byFlag; RELIC_CONTENT = ctx.content; return byFlag;
  }
  function buildRelics(ctx) {
    const run = ctx.run; const nv = run.nhanVat; const flagOf = fn('progress/relics', 'relicTakenFlag'); const byFlag = relicSources(ctx);
    const rows = [];
    for (const it of ctx.content.items.values()) {
      if (!(it.tag || []).includes('di_bao')) continue;
      const flag = safe(() => flagOf(it.id), 'di_bao_xong_' + it.id.replace(/^item\./, ''));
      const have = !!run.flags?.[flag] || (nv.tuiDo?.[it.id] ?? 0) > 0;
      const places = [];
      for (const e of byFlag.get(flag) || []) for (const dd of [].concat(e.requires?.dia_danh || [])) { const slot = ddSlot(ctx, dd); if (slot) places.push(relicPlace(ctx, e, slot)); }
      const meta = safe(() => TT.state().meta, {}) || {};
      const past = (meta.tienLo?.relics || []).includes(it.id); const carry = (meta.vatTheoKiep || []).includes(it.id);
      const held = (nv.tuiDo?.[it.id] ?? 0) > 0 || (nv.choCat?.[it.id] ?? 0) > 0 || !!(run.tongMon?.storage?.[it.id]) || (nv.kinhMach?.manh || []).some((m) => m && m.item === it.id);
      rows.push({ id: it.id, it, ten: it.ten, goi_y: it.goi_y || '', have, held, past, carry, taken: !!run.flags?.[flag], places, theoKiep: !!it.theo_kiep });
    }
    const RANK = { dang_mo: 0, cho_san: 1, chac: 2, dem: 3, hoi: 4, chua_ghe: 5, khoa: 6 };
    const ord = (r) => (r.have || r.held ? 100 : 0) + (r.past ? 50 : 0) + (r.places.length ? Math.min(...r.places.map((p) => RANK[p.st] ?? 9)) : 8);
    return rows.sort((a, b) => ord(a) - ord(b) || String(a.ten).localeCompare(String(b.ten), 'vi'));
  }
  function randomRelicEvents(ctx) {
    const run = ctx.run; const nam = run.nam;
    return [...ctx.content.encounters.values()].filter((e) => /^ev\.di_bao_/.test(e.id) && e.vars?.bao && !safe(() => fn('encounter/director', 'isRelicSource')(e), false)).map((e) => {
      const lim = e.limits?.hoi_chieu_nam || 0; const h = run.history?.[e.id]; const cd = h && lim ? Math.max(0, h.namCuoi + lim - nam) : 0;
      const gate = e.tags?.canh_gioi; const node = Object.values(run.nodes || {}).find((n) => n && n.encounter === e.id);
      return { e, cd, gate, node, noi: (e.tags?.noi || []).join(', '), dh: (e.tags?.dia_hinh || []).join(', ') };
    });
  }

/*@HET di_bao*/
/*@KHOI nhan_mach v1*/
  // ───── NHÂN MẠCH ─────
  function buildPeople(ctx) {
    const run = ctx.run; const groups = new Map();
    for (const [id, n] of Object.entries(run.npc || {})) {
      if (!n || n.chuaGap || !n.danhPhan) continue;
      if (!groups.has(n.danhPhan)) groups.set(n.danhPhan, []);
      groups.get(n.danhPhan).push({ id, n });
    }
    for (const arr of groups.values()) arr.sort((a, b) => (b.n.song !== false) - (a.n.song !== false) || (b.n.haoCam || 0) - (a.n.haoCam || 0) || (b.n.canhGioi || 0) - (a.n.canhGioi || 0));
    return groups;
  }
  const relInfo = (id) => safe(() => TT.game.relationInfo(id), null);

/*@HET nhan_mach*/
/*@KHOI tong_quan v1*/
  // ───── TỔNG QUAN: lá chắn tân thủ ─────
  function buildShield(ctx) {
    const run = ctx.run; const nv = run.nhanVat; const out = [];
    const max = safe(() => fn('character/character', 'thoNguyenToiDa')(nv), null);
    if (typeof max === 'number') {
      const con = max - nv.tuoi;
      out.push({ muc: con < 20 || con < max * 0.1 ? 'do' : con < 50 ? 'vang' : 'xanh', ten: 'Thọ nguyên', text: 'Còn ' + yrs(con) + ' (tối đa ' + Math.round(max) + ' tuổi).' + (con < 50 ? ' Lo đột phá hoặc tìm đan / cơ duyên tăng thọ.' : '') });
    }
    if (Number(nv.thuongThe) > 0) out.push({ muc: 'vang', ten: 'Thương thế', text: 'Đang bị thương (' + nv.thuongThe + '). Nghỉ hoặc dùng đan trước khi đánh tiếp.' });
    const bad = []; for (const [id, n] of Object.entries(run.npc || {})) if (n && !n.chuaGap && n.song !== false && BAD.has(n.danhPhan) && n.danhPhan !== 'doi_thu') bad.push({ id, n });
    const locF = fn('character/npc_place', 'npcLocation');
    for (const { id, n } of bad.slice(0, 60)) {
      const slot = (CFG.dinhVi && locF ? safe(() => locF(ctx, n), null) : null) || relInfo(id)?.place?.slot; if (!slot) continue;
      const ty = travelY(ctx, slot);
      if (ty !== null && ty <= 1) out.push({ muc: (n.canhGioi || 0) >= nv.canhGioi ? 'do' : 'vang', ten: 'Kẻ thù gần', text: n.ten + ' (' + realmName(n.canhGioi, n.tieuCanhGioi) + ') lần cuối thấy ở ' + placeName(ctx, slot) + ', cách ' + yrs(ty) + '.', slot });
    }
    const hen = buildHen(ctx).filter((e) => e.biet || CFG.heLo).slice(0, 3);
    for (const e of hen) out.push({ muc: 'xanh', ten: 'Sắp tới hẹn', text: e.ten + (e.slot ? ' · ' + placeName(ctx, e.slot) : '') + ' · còn ' + yrs(e.hen - run.nam), slot: e.slot });
    for (const h of auctionHits(ctx).slice(0, 3)) out.push({ muc: 'xanh', ten: 'Món đang canh', text: itemName(ctx, h.id) + ' dự kiến lên ' + (h.kind === 'dai_hoi' ? 'Đại hội đấu giá' : 'sàn đấu giá') + ' ở ' + placeName(ctx, h.slot) + ' năm ' + Math.floor(h.nam) + '.', slot: h.slot });
    for (const h of nodeHits(ctx).slice(0, 3)) out.push({ muc: 'xanh', ten: 'Món đang canh', text: itemName(ctx, h.id) + ': ' + h.why + ' ở ' + placeName(ctx, h.slot) + '.', slot: h.slot });
    return out;
  }

/*@HET tong_quan*/
/*@KHOI nhac v1*/
  // ───── NHẮC (sau khi game báo qua năm, đi đường, thế cục, xong sự kiện) ─────
  let SEEN = null; let SEEN_SEED = '';
  const seenSet = () => { const s = seedKey(); if (SEEN_SEED !== s) { SEEN = new Set(lsGet('seen:' + s, [])); SEEN_SEED = s; } return SEEN; };
  const markSeen = (k) => { const s = seenSet(); if (s.has(k)) return false; s.add(k); lsSet('seen:' + SEEN_SEED, [...s].slice(-400)); return true; };
  let SAY_T = null;
  // Dòng xác nhận nhỏ ở đáy khung mod (~2,6 giây). Không bao giờ dùng khung thông báo đen của game.
  const toast = (t) => safe(() => { act('báo: ' + String(t).slice(0, 70)); const host = (typeof WIN !== 'undefined' && WIN.el) || POP; if (!host) return;
    let sy = host.querySelector('.htt-say'); if (!sy) { sy = el('div', 'flex:0 0 auto;background:#3b2e22;color:#f4ecd8;padding:5px 10px;text-align:center;line-height:1.35;' + F(12.5)); sy.className = 'htt-say';
      const bd = host.querySelector('.htt-body'); if (bd && bd.parentElement === host) bd.after(sy); else host.append(sy); }
    sy.textContent = String(t); sy.style.display = 'block'; clearTimeout(SAY_T); SAY_T = setTimeout(() => { sy.style.display = 'none'; }, 2600); });
  const FEED = [];
  const feed = (t) => { const rn = runNow(); FEED.unshift({ t, nam: rn ? r1(rn.nam) : '' });   /* 4.4: hết ghi lỗi 'nam' khi chưa có kiếp */ if (FEED.length > 40) FEED.pop(); };
/*@HET nhac*/
/*@KHOI hop_tin v1*/
  // ───── HỘP TIN: phân 3 mức, gộp tin trùng, tự hết hạn theo thời gian game, không bao giờ hiện đè lên game ─────
  const NLOAI = [
    ['canh_co', 'Món đang canh xuất hiện', 'do', 'Quái, sự kiện đang mang món bạn canh.'],
    ['canh_dg', 'Đấu giá món đang canh', 'do', 'Đang mở hoặc còn ≤ 1 năm là đỏ; còn 1 đến 3 năm là vàng.'],
    ['dibao', 'Dị bảo sắp mở', 'do', 'Đang mở, đang chờ sẵn, đủ 300 năm chờ, hoặc còn ≤ 1 năm là đỏ; còn 1 đến 3 năm là vàng.'],
    ['chin', 'Linh dược chín', 'do', 'Linh điền ở động phủ có cây đã chín.'],
    ['san', 'Tự săn dừng', 'do', 'Tự săn dừng lại, kèm lý do.'],
    ['tho', 'Thọ, thương thế', 'do', 'Thọ còn dưới 10%, trọng thương, bản mệnh bị chấn tổn, bị thương mà hết đan chữa, sắp hết đan (vàng).'],
    ['tm', 'Tông môn', 'do', 'Tội sắp đủ mức bị Chấp pháp đường triệu về, việc tông giao còn dưới 1 năm.'],
    ['dl', 'Thân nhân', 'do', 'Đạo lữ, con cháu, sư đồ, bằng hữu qua đời (kèm ai giết), đạo lữ hay sư phụ kết thù.'],
    ['thu', 'Kẻ thù đột phá', 'do', 'Kẻ thù đột phá lên cao hơn cảnh giới của bạn. Thấp hơn thì chỉ ghi Nhật ký.'],
    ['hen', 'Hẹn sắp tới', 'vang', 'Bí cảnh, cơ duyên, việc đã nhận trong 1 năm tới. Chỗ không kịp tới (kể cả truyền tống) thì không báo.'],
    ['thecuc', 'Thế cục', 'vang', 'Thế cục trong thiên hạ (đại bỉ, đấu giá, tông môn tuyển đồ…) trong 1 năm tới. Tách riêng khỏi Hẹn.'],
    ['nuoi', 'Linh thú, pháp bảo', 'vang', 'Linh thú đủ nguyên liệu tiến hóa, bản mệnh dưỡng giai được hoặc có dị văn khắc được.'],
    ['tu', 'Đột phá, lên bậc tông môn', 'vang', 'Đủ điều kiện đột phá hoặc lên bậc tông môn.'],
    ['nq', 'Người quen', 'nk', 'Người quen đột phá, kết giao, qua đời.'],
    ['bq', 'Xuất quan quên đổi bộ', 'vang', 'Đã bế quan bằng nút của mod, xuất quan mà vẫn mang bộ bế quan.'],
    ['bc', 'Bí cảnh', 'do', 'Đang ở trong bí cảnh mà sắp hết hạn ngày; đại bí cảnh (Triều Khư) vừa mở gần.'],
    ['tvday', 'Tu vi đầy khi tự săn', 'vang', 'Tự săn vẫn chạy, chỉ nhắc một lần: tu vi đã đầy, lo đột phá.'],
    ['mod', 'Tin của mod', 'do', 'Mod tạm tắt một phần vì game vừa cập nhật, hoặc còn bản mod cũ chạy trùng.']];
  const NGUY = ['tho'];   // tin nguy: thấp nhất là Vàng
  const NRK = { tat: 0, nk: 1, vang: 2, do: 3 }; const NTEN = { do: 'Đỏ', vang: 'Vàng', nk: 'Nhật ký', tat: 'Tắt' };
  const NMAU = { do: '#b8322a', vang: '#c79a2e', lo: '#9b9384' };
  let NOTI = []; let NOTI_SEED = ''; let NOTI_LIVE = null; let HOP_KK = 0;
  const notiList = () => { const s0 = seedKey(); if (NOTI_SEED !== s0) { NOTI = lsGet('noti:' + s0, []); if (!Array.isArray(NOTI)) NOTI = []; NOTI_SEED = s0; } return NOTI; };
  const notiSave = () => { clearTimeout(notiSave._t); notiSave._t = setTimeout(() => lsSet('noti:' + NOTI_SEED, NOTI.slice(0, 80)), 300); };
  // 4.2: Hộp tin chia loại bằng tick nhỏ (bỏ tick loại nào thì loại đó không hiện, không lên dấu)
  const HOP_CHIP = [['canh', '🛒 Canh đồ', ['canh_co', 'canh_dg']], ['dibao', '🏺 Dị bảo', ['dibao']], ['nguy', '⚠ Nguy hiểm', ['tho']], ['hen', '⏳ Hẹn', ['hen']], ['tc', '🌐 Thế cục', ['thecuc']], ['bc', '🌀 Bí cảnh', ['bc', 'tvday']],
    ['tu', '🧘 Đột phá', ['tu', 'bq']], ['nuoi', '🐾 Linh thú · động phủ', ['nuoi', 'chin']], ['tm', '🏯 Tông môn', ['tm']], ['nguoi', '👥 Người', ['dl', 'thu', 'nq']], ['san', '🏹 Tự săn', ['san']], ['mod', '🐱 Mod', []]];
  const chipOf = (loai) => (HOP_CHIP.find((c) => c[2].includes(loai)) || HOP_CHIP[HOP_CHIP.length - 1])[0];
  const notiShow0 = (x) => !x.bo && !x.lo && (x.lv === 'do' || x.lv === 'vang');
  const notiShow = (x) => notiShow0(x) && !(CFG.hopAn || {})[chipOf(x.loai)];
  const notiCount = () => (CFG.bao === 'tat' ? 0 : notiList().filter((x) => notiShow(x) && !x.seen && (x.lv === 'do' || CFG.bao === 'tat_ca')).length);
  function notify(loai, key, t, sub, o) {
    o = o || {}; if (NOTI_LIVE) NOTI_LIVE.add(key);
    const def = (NLOAI.find((x) => x[0] === loai) || [0, 0, 'vang'])[2]; const ov = (CFG.baoLoai || {})[loai] || def; const base = o.lv || def;
    let lv = NRK[base] <= NRK[ov] ? base : ov; if (lv === 'tat') return; if (CFG.bao === 'tat' && lv !== 'nk') lv = 'nk';
    const nam = safe(() => runNow().nam, 0) || 0; const st = String(o.st || '');
    if (lv === 'nk') { if (markSeen('nk|' + key + '|' + st)) feed(t + (sub ? ': ' + sub : '')); return; }
    const L = notiList(); const x = L.find((y) => y.k === key);
    if (x) { const changed = st !== (x.st || '') || x.lv !== lv; Object.assign(x, { t, s: sub || '', slot: o.slot || null, open: o.open || null, het: o.het ?? null, noi: o.noi || null, mon: o.mon || null, lv, loai, miss: 0 });
      if (changed) { x.st = st; if (!x.bo) { x.seen = false; x.lo = false; x.lac = false; x.nam = nam; feed(t + (sub ? ': ' + sub : '')); } } }
    else { L.unshift({ k: key, loai, lv, t, s: sub || '', slot: o.slot || null, open: o.open || null, het: o.het ?? null, noi: o.noi || null, mon: o.mon || null, st, nam, seen: false, bo: false, lo: false, live: !!NOTI_LIVE, miss: 0 }); feed(t + (sub ? ': ' + sub : '')); }
    notiSave(); notiPaint();
  }
  // sau mỗi lượt kiểm: tin không còn đúng nữa thì tự gỡ (đã thu dược, đã qua…); quá hạn mà chưa xem thì chuyển "Đã qua"
  const notiSweep = (nam) => { const L = notiList();
    const nodes = safe(() => runNow().nodes, null) || {}; const conSK = (p) => { const nd = nodes[p.slot]; return !!(nd && nd.encounter === p.enc && !(nd.hetHanNam !== undefined && nd.hetHanNam <= nam)); };
    for (const x of L) { if (/^co\|[^|]+\|/.test(x.k)) { x.gone = true; continue; }
      if (Array.isArray(x.noi) && x.noi.length && !x.noi.some(conSK)) { x.gone = true; continue; }   // 4.2: chỗ đó hết sự kiện → gỡ luôn, không đánh dấu "lỡ"
      if (x.live && NOTI_LIVE && !NOTI_LIVE.has(x.k)) x.miss = (x.miss || 0) + 1;
      if (x.het !== null && x.het !== undefined && nam >= x.het) { if (!x.seen && !x.bo) x.lo = true; else x.gone = true; }
      else if (x.live && x.miss >= 3) { if (!x.seen && !x.bo && x.het) x.lo = true; else x.gone = true; }
      if (!x.live && x.seen && nam - (x.nam || 0) > 5) x.gone = true; }
    NOTI = L.filter((x) => !x.gone).slice(0, 80); notiSave(); notiPaint(); };
  // Bỏ qua 3 lần liền cùng loại tin đỏ → tự hạ xuống Vàng, báo kèm Hoàn tác. Không bao giờ tự nâng.
  const boQuaDem = (loai) => { if (!loai) return; const d = CFG.boDem = CFG.boDem || {}; d[loai] = (d[loai] || 0) + 1;
    const def = (NLOAI.find((y) => y[0] === loai) || [0, 0, 'vang'])[2]; const cur = (CFG.baoLoai || {})[loai] || def;
    if (d[loai] >= 3 && cur === 'do') { CFG.baoLoai = Object.assign({}, CFG.baoLoai, { [loai]: 'vang' }); d[loai] = 0; CFG.haCap = loai; act('tự hạ ' + loai); }
    saveCfg(); };
  const notiSeenAt = (gk, ik) => { let ch = false; for (const x of notiList()) if (!x.seen && x.open && x.open[0] === gk && x.open[1] === ik) { x.seen = true; ch = true; if (CFG.boDem && x.loai) CFG.boDem[x.loai] = 0; } if (ch) { notiSave(); notiPaint(); } };
  const notiTargets = () => { const s0 = new Set(); for (const x of notiList()) if (notiShow(x) && !x.seen) { s0.add('td/hop'); s0.add('td'); if (x.open) { s0.add(x.open[0]); s0.add(x.open[0] + '/' + x.open[1]); } } return s0; };
  function notiPaint() { safe(() => { const n = notiCount(); if (FAB && FAB._dot) { const d = FAB._dot; d.textContent = n > 9 ? '9+' : n > 1 ? String(n) : '!'; d.style.display = n ? 'block' : 'none';
      const nam = safe(() => runNow()?.nam, 0) || 0; const due = notiList().find((x) => notiShow(x) && !x.seen && !x.lac && x.lv === 'do' && x.het && x.het - nam <= 0.25);
      if (n && due) { due.lac = true; notiSave(); d.classList.remove('htt-lac'); void d.offsetWidth; d.classList.add('htt-lac'); } }
    for (const v of [...LIVE]) if (v.root && v.root._dots) safe(v.root._dots); }); }
  let checkTimer = null;
  let FEED_SEED = '';
  // 4.2: im lặng khi người chơi đang chạm / vừa quay lại app → việc nặng chờ; tối đa 1 lượt kiểm / 1,5 giây, chạy lúc máy rảnh
  const QUIET = { until: 0, last: 0 }; const quiet = () => Date.now() < QUIET.until; const imLang = (ms) => { QUIET.until = Math.max(QUIET.until, Date.now() + ms); };
  const ranh = (f, to) => (window.requestIdleCallback ? requestIdleCallback(f, { timeout: to || 1200 }) : setTimeout(f, 30));
  document.addEventListener('pointerdown', (e) => { const t = e.target; if (t && t.closest && t.closest('.htt-win,.htt-fab,.htt-root')) imLang(700); }, { capture: true, passive: true });
  const scheduleCheck = () => { clearTimeout(checkTimer); const now = Date.now(); const cho = Math.max(400, QUIET.until - now + 60, (QUIET.gian || 1500) - (now - QUIET.last));
    checkTimer = setTimeout(() => { if (quiet()) { scheduleCheck(); return; } ranh(() => { if (quiet()) { scheduleCheck(); return; } QUIET.last = Date.now(); chayCheck(); }); }, cho); };
  const CHAM = [];   // 4.2: việc nào của mod > 200 ms thì ghi lại (chỉ trên máy) và tự giãn nhịp
  const doCham = (ten, f) => { const t0 = performance.now(); const r = f(); const dt = performance.now() - t0; if (dt > 200) { CHAM.push({ t: new Date().toISOString().slice(11, 19), ten, ms: Math.round(dt) }); if (CHAM.length > 40) CHAM.shift(); QUIET.gian = Math.min(8000, (QUIET.gian || 1500) * 1.4); } else if (dt < 60 && QUIET.gian > 1500) QUIET.gian = Math.max(1500, QUIET.gian * 0.9); return r; };
  const chayCheck = () => doCham('kiểm', () => chayCheck0());
  const chayCheck0 = () => { DATA_VER++; const sk = seedKey(); if (sk !== FEED_SEED) { if (FEED_SEED) FEED.length = 0; FEED_SEED = sk; } cdChay('kiem', runChecks); safe(autoSync); };
  // Linh thú đủ nguyên liệu tiến hóa · bản mệnh dưỡng giai được hoặc có văn khắc được (mức vàng)
  function nuoiChecks(ctx) {
    const nv = ctx.run.nhanVat; const ct = ctx.content; const FF = C('familiar/familiar'); const GR = C('familiar/growth');
    for (const f of nv.familiars || []) for (const b of safe(() => GR.evolveBranches(ct, f), []) || []) { const mats = safe(() => GR.evolveMaterials(ct, nv, f, b), null); if (!mats) continue;
      if (Object.entries(mats).every(([id, k]) => (nv.tuiDo?.[id] || 0) >= k)) notify('nuoi', 'evo|' + f.id + '|' + b.id, (f.ten || safe(() => FF.familiarDef(ct, f).ten, 'Linh thú')) + ' đủ nguyên liệu tiến hóa', '→ ' + (safe(() => ct.enemies.get(b.id).ten, b.id)) + ' · tiến hóa ở bảng Ngự linh của game.', { open: ['tl', 'nl'] }); }
    if (nv.natal) { const N = C('character/natal'); const NR = C('character/natalRunes');
      if (!safe(() => N.ascendBlock(nv), 'x')) notify('nuoi', 'asc|' + nv.natal.grade, 'Bản mệnh dưỡng giai được', itemName(ctx, nv.natal.item) + ' lên ' + (PHAM[nv.natal.grade + 1] || '') + ' phẩm ở bảng Bản mệnh của game.', { open: ['tl', 'pb'] });
      for (const id of Object.keys(nv.natalRunes || {})) if (id !== nv.natal.innate?.id && !(nv.natal.runes || []).includes(id) && !safe(() => N.engraveBlock(nv, id, NR.RUNES), 'x'))
        notify('nuoi', 'kv|' + id, 'Dị văn ' + (NR.RUNES?.[id]?.name || id) + ' khắc được', 'Còn ô trống trên bản mệnh: khắc ở bảng Bản mệnh của game.', { open: ['tl', 'pb'] }); }
  }
  function runChecks() {
    const ctx = ctxNow(); if (!ctx) return; const run = ctx.run; const nv = run.nhanVat; const nam = run.nam;
    if (CFG.tuThu || CFG.tuAn) safe(() => tuLamKhiRanh(ctx));   // 4.3: chỉ chạy khi bạn bật
    safe(boDongBo);   /* tm4-1115: hướng tu theo bộ kinh mạch đang dùng */
    if (CFG.kmTuDong) safe(() => kmTuDong(ctx));   /* tm3 (Huy): tự xếp kinh mạch khi có cách tốt hơn */
    NOTI_LIVE = new Set();
    try {
      const W = ['tim', 'canh'];
      // 4.2: mỗi món 1 tin, nhiều nơi gộp lại (gần nhất lên đầu); tin tự gỡ khi mọi nơi đã hết sự kiện
      const gop = new Map(); for (const h of nodeHits(ctx)) if (!CFG.mute[h.id] && h.chac) {   // 4.3: chỉ nguồn chắc mới báo
        if (!gop.has(h.id)) gop.set(h.id, []); const a0 = gop.get(h.id); if (!a0.some((x) => x.slot === h.slot)) a0.push(Object.assign({ ty: travelY(ctx, h.slot) }, h)); }
      for (const [id, arr] of gop) { arr.sort((p, q) => (p.ty ?? 1e9) - (q.ty ?? 1e9)); const h = arr[0]; const ten = itemName(ctx, id);
        const dong = (x) => x.why + ' ở ' + placeName(ctx, x.slot) + (x.het ? ' · ' + conNua(x.het, nam, 'biến mất') : '') + (x.ty !== null && x.ty !== undefined ? ' · ' + diMat(x.ty) : '');
        const hetMax = arr.every((x) => x.het) ? Math.max(...arr.map((x) => x.het)) : null;
        notify('canh_co', 'co|' + id, ten + ' đang có' + (arr.length > 1 ? ' · ' + arr.length + ' nơi' : ''), arr.length > 1 ? arr.slice(0, 4).map((x) => '· ' + dong(x)).join('\n') : dong(h), { slot: h.slot, open: W, het: hetMax, st: 'co' + arr.length, noi: arr.map((x) => ({ slot: x.slot, enc: x.enc })), mon: id }); }
      for (const h of auctionHits(ctx)) { if (CFG.mute[h.id]) continue; const d = h.nam - nam; if (d > 3) continue; const ten = h.kind === 'dai_hoi' ? 'Đại hội đấu giá' : 'Đấu giá';
        notify('canh_dg', 'dg|' + h.id + '|' + h.slot + '|' + Math.floor(h.nam), ten + ' có ' + itemName(ctx, h.id), 'Ở ' + placeName(ctx, h.slot) + ' · ' + (d <= 0 ? 'đang mở, còn ' + yrs(h.nam + 1 - nam) + ' nữa đóng' : conNua(h.nam, nam, 'mở')),
          { slot: h.slot, open: W, het: h.nam + 1, lv: d <= REMIND ? 'do' : 'vang', st: d <= 0 ? 'mo' : d <= REMIND ? 'gan' : 'xa' }); }
      const KK = new Set(); /* 4.4.3: hẹn không kịp tới (kể cả truyền tống) thì không báo; thế cục tách loại riêng */
      if (!missing('hen').length) for (const e of buildHen(ctx)) if ((e.biet || CFG.heLo) && e.hen - nam <= REMIND && e.hen >= nam && e.loai !== 'viec') {
        const kH = 'hen|' + (e.key || e.ten + e.slot) + '|' + Math.floor(e.hen); const batDau = e.loai === 'the_cuc' && !String(e.key || '').startsWith('dd:');
        if (!batDau && e.slot && (safe(() => goiYTruyenTong(ctx, e.slot, e.hen), null) || {}).muc === 'do') { KK.add(kH); continue; }
        notify(e.loai === 'the_cuc' ? 'thecuc' : 'hen', 'hen|' + (e.key || e.ten + e.slot) + '|' + Math.floor(e.hen), ({ hen: 'Hẹn', the_cuc: 'Thế cục', co_duyen: 'Cơ duyên', bi_canh: 'Bí cảnh' }[e.loai] ? { hen: 'Hẹn', the_cuc: 'Thế cục', co_duyen: 'Cơ duyên', bi_canh: 'Bí cảnh' }[e.loai] + ': ' : 'Sắp tới: ') + e.ten, (e.slot ? placeName(ctx, e.slot) + ' · ' : '') + conNua(e.hen, nam), { slot: e.slot, open: ['tl', 'mt'], het: e.hen }); }
      HOP_KK = KK.size; if (KK.size) for (const x of notiList()) if (KK.has(x.k)) x.gone = true;
      for (const [slot, v] of Object.entries(run.noiChon || {})) if (v && v.chuNhan === 'nguoi_choi' && v.dongPhu) { const ripe = (v.dongPhu.linhDien || []).filter((cr) => cr.chinNam <= nam);
        if (ripe.length) notify('chin', 'chin|' + slot, 'Linh dược đã chín', (/^Động phủ/i.test(v.tenMoi || placeName(ctx, slot)) ? '' : 'Động phủ ') + (v.tenMoi || placeName(ctx, slot)) + ': ' + [...new Set(ripe.map((cr) => itemName(ctx, cr.item)))].join(', ') + ' · về thu kẻo lỡ', { slot, open: ['tl', 'dp'] }); }
      if (!missing('dibao').length) for (const r of buildRelics(ctx)) { if (r.have) continue;
        for (const p of r.places) { if (!p.known && (!CFG.heLo || p.st === 'khoa')) continue; const where = placeName(ctx, p.slot); const k = 'rel|' + p.enc; const o = { slot: p.slot, open: ['tim', 'db'] };
          if (p.st === 'dang_mo') notify('dibao', k, 'Dị bảo ' + r.ten + ' đang mở', where + (p.until ? ' · ' + conNua(p.until, nam, 'đóng') : ''), Object.assign(o, { het: p.until || null, st: 'mo' }));
          else if (p.st === 'cho_san') notify('dibao', k, 'Dị bảo ' + r.ten + ' đang chờ sẵn', where + ': tới là gặp', Object.assign(o, { st: 'san' }));
          else if (p.st === 'chac') notify('dibao', k, r.ten + ': ghé là chắc chắn có', where, Object.assign(o, { st: 'chac' }));
          else if (p.st === 'dem' && p.when - nam <= 3) notify('dibao', k, r.ten + ' sắp chắc chắn có', where + ' · ' + conNua(p.when, nam), Object.assign(o, { lv: p.when - nam <= REMIND ? 'do' : 'vang', st: p.when - nam <= REMIND ? 'gan' : 'xa' })); } }
      const max = safe(() => fn('character/character', 'thoNguyenToiDa')(nv), null);
      if (max && max - nv.tuoi < max * 0.1) notify('tho', 'tho', 'Thọ chỉ còn ' + yrs(max - nv.tuoi), 'Dưới 10% thọ tối đa: ưu tiên đột phá (được cộng thọ) hoặc tìm đan tăng thọ.', { open: ['tl', 'mt'] });
      if (Number(nv.thuongThe) >= 3) notify('tho', 'thuong', 'Đang trọng thương', 'Đánh hay đột phá lúc này rất dễ mất mạng: dưỡng thương hoặc dùng đan trị thương trước.', { open: ['tl', 'mt'] });
      safe(() => danBao(ctx));   /* tm3: hết / sắp hết đan chữa thương */
      if (nv.natal && safe(() => fn('character/natal', 'isNatalDamaged')(nv), false)) notify('tho', 'natal_ton', 'Bản mệnh bị chấn tổn', 'Chiêu và văn của bản mệnh tạm tắt: Tĩnh dưỡng ở bảng Bản mệnh của game.', { open: ['tl', 'pb'] });
      const tv = run.tongMon?.slot ? safe(() => G().tongMonView && G().tongMonView(), null) : null;
      if (tv) { const lw = tv.law || {};
        if (lw.guilt > 0 && lw.summonAt && lw.guilt >= lw.summonAt * 0.7) notify('tm', 'tm|toi', 'Tội trạng ' + lw.guilt + '/' + lw.summonAt, 'Đủ ' + lw.summonAt + ' thì Chấp pháp đường triệu về xét án. Tội phai dần theo năm, lập công để bù.', { open: ['th', 'tm'], st: String(lw.guilt >= lw.summonAt) });
        const du = lw.duty; if (du && du.yearsLeft !== undefined && du.yearsLeft < 1 && (du.done ?? 0) < (du.need ?? 1)) notify('tm', 'tm|viec|' + (du.kind || du.name), 'Việc tông giao sắp hết hạn', (du.name || du.kind) + ' ' + (du.done ?? 0) + '/' + (du.need ?? '?') + ' · còn ' + yrs(du.yearsLeft), { open: ['th', 'tm'], het: nam + du.yearsLeft });
        if (tv.bacKe && Array.isArray(tv.thieu) && !tv.thieu.length) notify('tu', 'tm|len|' + tv.bacKe, 'Đủ điều kiện lên ' + tv.bacKe, tv.ten + ': về tông môn xin thăng bậc.', { open: ['th', 'tm'], slot: run.tongMon.slot }); }
      const R0 = C('kernel/realms'); const need = safe(() => R0.tuViCan(nv.canhGioi, nv.tieuCanhGioi), null);
      if (need && nv.tuVi >= need && nv.tieuCanhGioi >= (R0.TIEU_MAX ?? 3) && R0.CANH_GIOI?.[nv.canhGioi + 1]) notify('tu', 'dp|' + nv.canhGioi, 'Đủ tu vi đột phá lên ' + R0.CANH_GIOI[nv.canhGioi + 1].ten, 'Xem Dự đoán đột phá ở Mục tiêu trước khi xung kích. Nên lưu tiến trình trước.', { open: ['tl', 'mt'] });
      safe(() => nuoiChecks(ctx));
      // Đại hội tỉ thí liên tông (bảng Trúc Cơ 25 năm, Kết Đan 60 năm, Nguyên Anh 200 năm một kỳ): đúng hàm grand_tournament của game
      safe(() => { const GT = C('progress/grand_tournament'); const bang = nv.canhGioi; if (!(GT.GRAND_REALMS || []).includes(bang)) return;
        const ten = realmName(bang, 0).replace(/ Sơ kỳ$/, ''); const dang = GT.openTerm(ctx, bang); const host = GT.openHost(ctx, bang);
        if (dang !== undefined && host) notify('hen', 'gt|' + bang + '|' + dang, 'Đại hội tỉ thí bảng ' + ten + ' đang mở', 'Ở ' + placeName(ctx, host) + '. Tới nơi để dự (mỗi kỳ dự 1 lần).', { slot: host });
        else { const k = GT.grandTermIndex(ctx, bang) + 1; const y = GT.grandTermStart(ctx, bang, k); if (typeof y === 'number' && y > nam && y - nam <= 1) notify('hen', 'gt|' + bang + '|' + k, 'Đại hội tỉ thí bảng ' + ten + ' sắp mở', 'Còn ' + yrs(y - nam) + ' nữa (năm ' + Math.floor(y) + ').', { het: y + 0.5 }); } });
      // ⭐ Quan tâm: tới gần (≤ 1 năm) hoặc tông môn đang tuyển đồ thì báo
      safe(() => { const tdm = new Map(); for (const e of run.theGioi?.dangDien || []) if (e.id === 'world.tong_mon_tuyen_do') tdm.set(e.slot, e);
        for (const [k, v] of Object.entries(CFG.quanTam || {})) { if (v.kind === 'tm') { const e = tdm.get(v.slot); if (e) notify('hen', 'qt|' + k + '|' + Math.floor(e.tuNam), '⭐ ' + v.ten + ' đang tuyển đồ', 'Tới năm ' + Math.floor(e.denNam) + ' (còn ' + yrs(e.denNam - nam) + ').', { slot: v.slot, het: e.denNam }); }
          else if (v.nam && v.nam - nam <= 1 && v.nam + 0.5 > nam) notify('hen', 'qt|' + k, '⭐ ' + v.ten + (v.nam > nam ? ' sắp tới' : ' đang diễn'), v.nam > nam ? 'Còn ' + yrs(v.nam - nam) + ' nữa (năm ' + Math.floor(v.nam) + ').' : '', { slot: v.slot || null, het: v.nam + 0.5 }); } });
      // Xuất quan mà vẫn mang bộ bế quan (bộ 2): nhắc đổi về bộ 1 (chỉ khi đã bấm Bế quan với bộ 2 của mod và thời gian đã trôi)
      safe(() => { const a0 = C('character/meridianLoadout').activeLoadout(nv); const dangBQ = run.active?.waiting?.kind === 'be_quan';
        if (a0 !== 1) { if (CFG.bqDung) { CFG.bqDung = false; saveCfg(); } return; }
        if (CFG.bqDung && !dangBQ && nam > (CFG.bqNam || 0) + 0.01) notify('bq', 'bq|xuat', 'Đã xuất quan, đang mang bộ bế quan', 'Đổi về Bộ 1 · Chiến đấu trước khi đi săn, đánh nhau.', { open: ['tl', 'km'] }); });
    } finally { notiSweep(nam); NOTI_LIVE = null; }
    if (CFG.watch.length && (AUC.sig !== watchSig() || Math.abs(AUC.at - nam) >= 2) && !runChecks.quet) { runChecks.quet = true; scanAuctions(null).then(() => { cdChay('kiem', runChecks); cdChay('map', redrawMap); }).finally(() => { runChecks.quet = false; }); }
    cdChay('map', redrawMap);
  }
  function onPeople(kind, p) {
    const run = runNow(); if (!run || !p) return;
    const ids = [p.npc, p.a, p.b, p.winner, p.loser].filter(Boolean);
    for (const id of ids) {
      const n = run.npc?.[id]; if (!n || n.chuaGap || !n.danhPhan) continue;
      const lab = (DANH_PHAN.find((d) => d[0] === n.danhPhan) || [0, n.danhPhan])[1];
      const m = kind === 'up' ? lab + ' ' + n.ten + ' đột phá lên ' + realmName(p.realm ?? n.canhGioi, 0).replace(/ Sơ kỳ$/, '') :
        kind === 'die' ? lab + ' ' + n.ten + ' đã qua đời' + (n.killedBy === 'nguoi_choi' ? ' (do bạn ra tay)' : n.killedBy && run.npc?.[n.killedBy] ? ' · bị ' + run.npc[n.killedBy].ten + ' giết' : '') : kind === 'bond' ? lab + ' ' + n.ten + ' vừa kết ' + ({ friend: 'bằng hữu', foe: 'thù', consort: 'đạo lữ' }[p.kind] || p.kind) :
        lab + ' ' + n.ten + ' giao thủ';
      const me = safe(() => run.nhanVat.canhGioi, 0); const realm = p.realm ?? n.canhGioi;
      const THAN = ['dao_lu', 'su_phu', 'con', 'chau', 'tri_ky', 'ket_nghia', 'bang_huu', 'de_tu'];
      if (THAN.includes(n.danhPhan) && (kind === 'die' || (kind === 'bond' && p.kind === 'foe' && (n.danhPhan === 'dao_lu' || n.danhPhan === 'su_phu')))) { const k0 = kind === 'die' && n.killedBy && n.killedBy !== 'nguoi_choi' ? n.killedBy : null; const kn = k0 && run.npc?.[k0];
        notify('dl', 'dl|' + id + '|' + kind, m, kind === 'die' ? 'Năm ' + Math.floor(run.nam) + (kn && kn.song !== false ? '. Kẻ giết: ' + kn.ten + ' · ' + realmName(kn.canhGioi, kn.tieuCanhGioi) + '. Xem ở Quan hệ → Kẻ địch.' : '') : '', { open: ['th', 'nm'] }); }
      else if (kind === 'up' && BAD.has(n.danhPhan) && realm > me) notify('thu', 'thu|' + id + '|' + realm, m, 'Giờ cao hơn cảnh giới của bạn: tránh chạm mặt, xem vị trí ở Quan hệ.', { open: ['th', 'nm'] });
      else notify('nq', 'nq|' + id + '|' + kind + '|' + (realm ?? '') + '|' + (p.kind || ''), m, '');
      break;
    }
  }

/*@HET hop_tin*/
/*@KHOI ban_do v1*/
  // ───── BẢN ĐỒ: lớp đánh dấu (Pixi), chỉ vẽ, không đụng sương ─────
  let LAYER = null;
  const COL = { hen: 0x4a6f8a, canh: 0xc9a032, dibao: 0x6a1b7a, thu: 0xc4472c };
  function redrawMap() {
    if (!LAYER || !TT.pixi) return; const ctx = ctxNow();
    for (const c of LAYER.removeChildren()) safe(() => c.destroy());
    if (!ctx) return;
    const G = new TT.pixi.Graphics(); const v8 = typeof G.circle === 'function' && typeof G.stroke === 'function';
    const daMo = fn('world/suong', 'slotDaMo');
    const ring = (slot, color, r) => {
      const s = safe(() => ctx.world.slot(slot), null); if (!s) return;
      if (!CFG.sangMap && daMo && !safe(() => daMo(ctx, slot), true)) return;
      if (v8) { G.circle(s.x, s.y, r).stroke({ width: 1.6, color, alpha: 0.95 }); G.circle(s.x, s.y, r * 0.35).fill({ color, alpha: 0.9 }); }
      else { G.lineStyle(1.6, color, 0.95); G.drawCircle(s.x, s.y, r); G.beginFill(color, 0.9); G.drawCircle(s.x, s.y, r * 0.35); G.endFill(); }
    };
    if (CFG.map.hen) for (const e of buildHen(ctx).slice(0, 60)) if (e.slot && (e.biet || CFG.heLo)) ring(e.slot, COL.hen, 6);
    if (CFG.map.canh) { for (const h of auctionHits(ctx).slice(0, 40)) ring(h.slot, COL.canh, 9); for (const h of nodeHits(ctx)) ring(h.slot, COL.canh, 9); }
    if (CFG.map.dibao && !missing('dibao').length) for (const r of buildRelics(ctx)) if (!r.have) for (const p of r.places) if (p.known || CFG.heLo) ring(p.slot, COL.dibao, 8);
    if (CFG.map.thu) for (const [id, n] of Object.entries(ctx.run.npc || {})) if (n && !n.chuaGap && n.song !== false && n.danhPhan === 'ke_thu') { const s = relInfo(id)?.place?.slot; if (s) ring(s, COL.thu, 7); }
    LAYER.addChild(G); safe(() => TT.map.requestRender());
  }

/*@HET ban_do*/
/*@KHOI giao_dien v1*/
  // ───── GIAO DIỆN ─────
  let CSS_DONE = false;
  const ensureCss = () => {
    if (CSS_DONE || !document.head) return; CSS_DONE = true;
    const st = document.createElement('style'); st.id = ID + '_css';
    st.textContent = '.htt-root input:not([type=checkbox]):not([type=radio]),.htt-root textarea,.htt-root select,.htt-win input:not([type=checkbox]):not([type=radio]),.htt-win textarea,.htt-win select{font-size:max(16px,1em)!important}.htt-nhe,.htt-nhe *{transition:none!important;animation:none!important;box-shadow:none!important;text-shadow:none!important;backdrop-filter:none!important;-webkit-backdrop-filter:none!important}.htt-root button,.htt-root [role=button],.htt-win button{touch-action:manipulation}@media (pointer:coarse){[filter="url(#htt-ink)"]{filter:none!important}.htt-root svg{filter:none!important}}.htt-root,.htt-root *{box-sizing:border-box}.htt-root{overflow-x:clip;width:100%;max-width:100%}'
      + '.htt-root div,.htt-root span,.htt-root label{min-width:0}.htt-root select,.htt-root input:not([type=checkbox]):not([type=radio]){width:100%;max-width:100%;min-width:0}.htt-root label select{width:auto;flex:0 0 auto}.htt-root input[type=checkbox]{width:18px;height:18px;flex:0 0 auto;margin:0}'
      + '.htt-list{display:grid;grid-template-columns:minmax(0,1fr);gap:5px}.htt-root button{max-width:100%}'
      + '.htt-ic{flex:0 0 auto;display:inline-flex;align-items:center}.htt-ic img{max-width:100%;max-height:100%}'
      + '.htt-win,.htt-root,.htt-root button,.htt-root input,.htt-root select,.htt-root textarea,.htt-tip{font-family:"Noto Serif","Noto Serif SC",Cambria,"Times New Roman",serif}'
      + '.htt-root .hud-cau-hinh-hang{margin:5px 0}.htt-root .hud-cau-hinh-hang>span{white-space:normal;flex:1 1 9em;min-width:0;line-height:1.4;color:var(--muc);font-size:calc(13px * var(--co-chu,1))}.htt-root .hud-cau-hinh-chon{max-width:100%}.htt-root .hud-cau-hinh-nhom>.hud-cau-hinh-chon{justify-content:flex-start;margin-left:0}.htt-root .hud-cau-hinh-chon button{min-height:30px;padding:3px 10px;font-family:inherit;font-size:calc(13px * var(--co-chu,1));line-height:1.3;border-radius:0;-webkit-appearance:none;appearance:none;touch-action:manipulation;transition:background-color .12s,color .12s}.htt-root .hud-cau-hinh-chon button:not(.dang-chon):hover{border-color:var(--chu-do);color:var(--chu-do)}.htt-root .htt-nhom-t{font-weight:700;color:var(--chu-do,#7a1f1a);letter-spacing:.05em;font-size:calc(13.5px * var(--co-chu,1));margin:6px 0 0;padding-top:6px;background:linear-gradient(90deg,transparent,var(--vien-muc) 15%,var(--vien-muc) 85%,transparent) top / 100% 1px no-repeat}.htt-root .hud-cau-hinh-nhom:first-child>.htt-nhom-t{background:none;padding-top:0}.htt-root button.htt-i{display:inline-grid;place-items:center;width:19px;height:19px;padding:0;margin:0 0 0 2px;vertical-align:1px;font:italic 700 11px/1 "Noto Serif",Georgia,serif;color:var(--chu-do,#7a1f1a);background:transparent;border:1px solid var(--chu-do,#7a1f1a);border-radius:50%;cursor:pointer;min-height:0}.htt-root button.nut-phu,.htt-root button.nut-nho{font-family:inherit;color:var(--muc);background:#ffffff59;border:1px solid var(--vien-muc);border-radius:0;-webkit-appearance:none;appearance:none}.htt-root button.nut-phu:hover,.htt-root button.nut-nho:hover{border-color:var(--chu-do);color:var(--chu-do)}.htt-root button.nut-chinh{font-family:inherit;font-weight:700;letter-spacing:.04em;color:var(--giay,#f0e9d6);background:var(--chu-do,#7a1f1a);border:1px solid var(--chu-do,#7a1f1a);border-radius:0;box-shadow:inset 0 0 0 2px var(--chu-do,#7a1f1a),inset 0 0 0 3px #f0e9d6cc;-webkit-appearance:none;appearance:none}.htt-root button:disabled{opacity:.5;cursor:default}.htt-root select{-webkit-appearance:none;appearance:none;font-family:inherit;color:var(--muc);background:#ffffff59 url("data:image/svg+xml,%3Csvg xmlns=%27http://www.w3.org/2000/svg%27 viewBox=%270 0 10 6%27%3E%3Cpath d=%27M1 1l4 4 4-4%27 fill=%27none%27 stroke=%27%232b2b2b%27 stroke-width=%271.4%27/%3E%3C/svg%3E") no-repeat right 7px center/10px 6px;border:1px solid var(--vien-muc);border-radius:0!important;padding-right:24px!important;min-height:32px}.htt-root .hud-cau-hinh-hang select{width:auto!important;flex:0 1 auto;max-width:100%}.htt-root input.htt-so{width:80px!important;flex:0 0 auto;padding:4px 6px;font-size:16px;font-family:inherit;text-align:center;color:var(--muc);background:#ffffff80;border:1px solid var(--vien-muc);border-radius:0;margin-left:auto}.htt-root input[type=checkbox]{accent-color:var(--chu-do,#7a1f1a)}.htt-win .hud-cau-hinh-hang{margin:5px 0}.htt-win .hud-cau-hinh-hang>span{white-space:normal;flex:1 1 9em;min-width:0;line-height:1.4;color:var(--muc);font-size:calc(13px * var(--co-chu,1))}.htt-win .hud-cau-hinh-chon{max-width:100%}.htt-win .hud-cau-hinh-chon button{min-height:30px;padding:3px 10px;font-family:inherit;font-size:calc(13px * var(--co-chu,1));line-height:1.3;border-radius:0;-webkit-appearance:none;appearance:none;touch-action:manipulation;transition:background-color .12s,color .12s}.htt-win .hud-cau-hinh-chon button:not(.dang-chon):hover{border-color:var(--chu-do);color:var(--chu-do)}.htt-win .htt-nhom-t{font-weight:700;color:var(--chu-do,#7a1f1a);letter-spacing:.05em;font-size:calc(13.5px * var(--co-chu,1));margin:6px 0 0;padding-top:6px;background:linear-gradient(90deg,transparent,var(--vien-muc) 15%,var(--vien-muc) 85%,transparent) top / 100% 1px no-repeat}.htt-win .hud-cau-hinh-nhom:first-child>.htt-nhom-t{background:none;padding-top:0}.htt-win button.htt-i{display:inline-grid;place-items:center;width:19px;height:19px;padding:0;margin:0 0 0 2px;vertical-align:1px;font:italic 700 11px/1 "Noto Serif",Georgia,serif;color:var(--chu-do,#7a1f1a);background:transparent;border:1px solid var(--chu-do,#7a1f1a);border-radius:50%;cursor:pointer;min-height:0}.htt-win button.nut-phu,.htt-win button.nut-nho{font-family:inherit;color:var(--muc);background:#ffffff59;border:1px solid var(--vien-muc);border-radius:0;-webkit-appearance:none;appearance:none}.htt-win button.nut-phu:hover,.htt-win button.nut-nho:hover{border-color:var(--chu-do);color:var(--chu-do)}.htt-win button.nut-chinh{font-family:inherit;font-weight:700;letter-spacing:.04em;color:var(--giay,#f0e9d6);background:var(--chu-do,#7a1f1a);border:1px solid var(--chu-do,#7a1f1a);border-radius:0;box-shadow:inset 0 0 0 2px var(--chu-do,#7a1f1a),inset 0 0 0 3px #f0e9d6cc;-webkit-appearance:none;appearance:none}.htt-win button:disabled{opacity:.5;cursor:default}.htt-win select{-webkit-appearance:none;appearance:none;font-family:inherit;color:var(--muc);background:#ffffff59 url("data:image/svg+xml,%3Csvg xmlns=%27http://www.w3.org/2000/svg%27 viewBox=%270 0 10 6%27%3E%3Cpath d=%27M1 1l4 4 4-4%27 fill=%27none%27 stroke=%27%232b2b2b%27 stroke-width=%271.4%27/%3E%3C/svg%3E") no-repeat right 7px center/10px 6px;border:1px solid var(--vien-muc);border-radius:0!important;padding-right:24px!important;min-height:32px}.htt-win .hud-cau-hinh-hang select{width:auto!important;flex:0 1 auto;max-width:100%}.htt-win input.htt-so{width:80px!important;flex:0 0 auto;padding:4px 6px;font-size:16px;font-family:inherit;text-align:center;color:var(--muc);background:#ffffff80;border:1px solid var(--vien-muc);border-radius:0;margin-left:auto}.htt-win input[type=checkbox]{accent-color:var(--chu-do,#7a1f1a)}'
      + '.htt-root svg.htt-ii,.htt-win svg.htt-ii{width:1.2em;height:1.2em;vertical-align:-.25em;flex:0 0 auto;display:inline-block}.htt-root .htt-dot{display:inline-block;width:.72em;height:.72em;border-radius:50%;vertical-align:.02em;box-shadow:0 0 0 1.2px #2b2b2b55;margin-right:.15em}.htt-root .nut-chinh svg.htt-ii,.htt-root .dang-chon svg.htt-ii{--htt-muc:var(--giay,#f0e9d6);--htt-son:var(--giay,#f0e9d6)}.htt-root .htt-next{border:1.5px solid var(--chu-do,#7a1f1a);background:#7a1f1a0d;padding:7px 9px;display:flex;gap:8px;align-items:center}.htt-root .htt-luu{font-style:italic;color:var(--muc-nhat,#6b6558)}.htt-root .htt-ic{cursor:pointer}'
      + '.htt-win:before,.htt-win:after{content:"";position:absolute;width:13px;height:13px;border:2px solid var(--chu-do,#7a1f1a);pointer-events:none;z-index:6}.htt-win:before{left:3px;top:3px;border-right:0;border-bottom:0}.htt-win:after{right:3px;bottom:3px;border-left:0;border-top:0}'
      + '.htt-body{scrollbar-gutter:stable}.htt-card{content-visibility:auto;contain-intrinsic-size:auto 76px}.htt-thoang .htt-card{padding:10px 11px!important}.htt-thoang button{min-height:38px}.htt-thoang{row-gap:10px!important}'
      + '@keyframes htt-lac{0%,100%{transform:rotate(0)}15%{transform:rotate(-16deg) scale(1.15)}35%{transform:rotate(13deg) scale(1.15)}55%{transform:rotate(-9deg)}75%{transform:rotate(5deg)}}.htt-lac{animation:htt-lac .75s ease-in-out 2}'
      + '.htt-pc2 .htt-list2{grid-template-columns:repeat(2,minmax(0,1fr))!important}.htt-hep .htt-nl{display:none}.htt-hep .htt-nav button{min-height:42px!important}.htt-root div::-webkit-scrollbar{height:0}.htt-root button:focus-visible,.htt-nav button:focus-visible{outline:2px solid var(--chu-do,#7a1f1a);outline-offset:1px}.htt-nav button{-webkit-user-select:none;user-select:none}'
      + '.htt-win ::-webkit-scrollbar{width:6px}.htt-win ::-webkit-scrollbar-thumb{background:rgba(43,43,43,.3);border-radius:3px}.htt-root button{transition:background-color .12s}.htt-root button:active{transform:translateY(1px)}';
    document.head.append(st);
  };
  const el = (tag, css, text) => { const e = document.createElement(tag); if (css) e.style.cssText = css; if (text !== undefined) e.textContent = text; return e; };
  const F = (px) => 'font-size:calc(' + px + 'px * var(--co-chu,1))';
  const S = { h: 'font-weight:700;color:var(--muc);' + F(15), sub: 'color:var(--muc-nhat);' + F(12), txt: 'color:var(--muc);' + F(13) + ';line-height:1.45',
    card: 'border:1px solid var(--vien-hud);border-radius:6px;padding:7px 8px;background:var(--nen-hud);display:grid;gap:3px;min-width:0' };
  // Màu mức nguy hiểm lấy đúng mã màu game dùng cho vùng / trận: an toàn, ngang sức, hiểm, tử địa. Luôn kèm chữ, không chỉ dựa vào màu.
  const MUC = { xanh: '#3d8a4a', vang: '#c9a032', do: '#c4472c', tim: '#6a1b7a', lam: '#4a6f8a' };
  const MUC_CHU = { xanh: 'Ổn', vang: 'Nên để ý', do: 'Cần làm', tim: 'Nguy cấp' };
  const btn = (text, onClick, cls) => { const b = el('button', 'padding:6px 8px;cursor:pointer;white-space:nowrap;flex:0 0 auto;touch-action:manipulation;' + F(13), text); b.type = 'button'; b.className = cls || 'nut-phu'; b.onclick = (ev) => { ev.stopPropagation(); safe(onClick); }; return b; };
/*@HET giao_dien*/
/*@KHOI kieu_cau_hinh v1*/
  // ── Kiểu màn Cấu hình của game: tên bên trái kèm (i), nút chọn bên phải, nút đang chọn tô đỏ son. Dùng đúng class của game. ──
  const iTip = (text) => { const b = el('button', null, 'i'); b.type = 'button'; b.className = 'htt-i'; b.setAttribute('aria-label', 'Giải thích'); b.onclick = (e) => { e.stopPropagation(); showTip(b, text); };
    hoverMo(b, () => showTip(b, text)); return b; };
  const chonNut = (opts, isOn, onPick) => { const w = el('div'); w.className = 'hud-cau-hinh-chon';
    const paint = () => { for (const b of w.children) { const on = !!safe(() => isOn(b._v), false); b.classList.toggle('dang-chon', on); b.setAttribute('aria-pressed', String(on)); } };
    for (const [v, l, css] of opts) { const b = el('button', css || null, l); b.type = 'button'; b._v = v; b.onclick = (e) => { e.stopPropagation(); safe(() => onPick(v)); paint(); }; w.append(b); }
    paint(); w._paint = paint; return w; };
  const hang = (label, tip, ctrl) => { const r = el('div'); r.className = 'hud-cau-hinh-hang'; const t = el('span'); t.append(document.createTextNode(label)); if (tip) t.append(document.createTextNode(' '), iTip(tip)); r.append(t); if (ctrl) r.append(ctrl); return r; };
  const nhomT = (title) => { const t = el('div', null, title); t.className = 'htt-nhom-t'; return t; };
  const nhom = (title, ...kids) => { const g = el('div'); g.className = 'hud-cau-hinh-nhom'; if (title) g.append(nhomT(title)); g.append(...kids.filter(Boolean)); return g; };
  // 4.2: 1 nút gạt thay cặp Bật / Tắt (gọn, nhãn đủ 1 dòng)
  const batTat = (label, get, set, tip, after) => { const b = el('button', ''); b.type = 'button'; b.className = 'nut-phu htt-gat';
    const ve = () => { const on = !!get(); b.textContent = on ? '● Bật' : '○ Tắt'; b.setAttribute('aria-pressed', on ? 'true' : 'false'); b.style.cssText = 'flex:0 0 auto;min-width:66px;min-height:30px;padding:2px 10px;border-radius:15px;font-weight:700;cursor:pointer;touch-action:manipulation;' + F(12.5) + (on ? ';background:var(--chu-do,#7a1f1a);color:var(--giay,#f0e9d6);border:1px solid var(--chu-do,#7a1f1a)' : ';background:transparent;color:var(--muc);border:1px solid var(--vien-muc)'); };
    b.onclick = () => { set(!get()); saveCfg(); act('đổi: ' + label.slice(0, 30)); ve(); if (after) safe(after); }; ve(); return hang(label, tip, b); };
  const soO = (get, set, min, max, step) => { const i = el('input'); i.type = 'number'; i.className = 'htt-so'; i.min = min; i.max = max; if (step) i.step = step; i.value = get(); i.inputMode = 'decimal';
    i.onchange = () => { const v = Math.max(min, Math.min(max, Number(i.value) || min)); i.value = v; set(v); saveCfg(); }; return i; };
  const giaiThich = (text) => { const d = el('div', S.sub + ';display:flex;align-items:center;gap:4px'); d.append(iTip(text), document.createTextNode(' Giải thích')); return d; };   // 4.2: chữ dài vào ⓘ
  const row = (...kids) => { const r = el('div', 'display:flex;gap:6px;flex-wrap:wrap;align-items:center'); r.append(...kids.filter(Boolean)); return r; };
  const card = (title, text, muc, act, ic, tip) => {
    const c = el('div', S.card + ';overflow-wrap:anywhere' + (muc ? ';border-left:4px solid ' + MUC[muc] : '') + (muc === 'tim' ? ';background:rgba(106,27,122,.08)' : '')); c.className = 'htt-card';
    if (tip) c.setAttribute('data-tip', tip);
    const head = el('div', 'display:flex;flex-wrap:wrap;gap:6px;align-items:flex-start'); const body = el('div', 'flex:1 1 9em;min-width:9em;display:grid;gap:2px');
    if (title) body.append(el('div', 'font-weight:700;color:var(--muc);' + F(13), title)); if (text) body.append(el('div', S.txt + ';white-space:pre-line', text));
    if (ic) head.append(ic); head.append(body); if (act) { if (act.style) act.style.marginLeft = 'auto'; head.append(act); } c.append(head); return c;
  };
  const line = (text, act, color) => { const r = el('div', 'display:flex;gap:6px;align-items:flex-start'); r.append(el('span', S.txt + ';flex:1 1 auto;min-width:0' + (color ? ';color:' + color : ''), text)); if (act) r.append(act); return r; };
  const icon = (id, size) => { if (!id) return null; const w = el('span', 'width:' + size + 'px;height:' + size + 'px'); w.className = 'htt-ic';
    const k = safe(() => TT.ui.kit.itemIcon({ id, size }), null); if (!(k instanceof Node)) return null; w.append(k); w.style.cursor = 'pointer';
    hoverMo(w, () => showTip(w, itemTipNode(id)));
    w.onclick = (e) => { e.stopPropagation(); showTip(w, itemTipNode(id)); };   // chạm ẢNH: bảng công dụng, chỉ số đúng của game
    setTimeout(() => safe(() => { const im = w.querySelector('img'); const hong = () => { if (w.querySelector('.htt-chu')) return; const n = String(itemName(ctxNow() || { content: TT.game.env.content }, id) || '?').trim(); const f = el('span', 'display:grid;place-items:center;width:100%;height:100%;border-radius:5px;background:var(--nen-hud,#efe6d2);border:1px solid var(--vien-hud,#cbbd9f);color:var(--chu-do,#7a1f1a);font-weight:700;font-size:' + Math.round(size * 0.45) + 'px', n.charAt(0).toUpperCase()); f.className = 'htt-chu'; if (im) im.style.display = 'none'; w.append(f); };
      if (im) { if (im.complete && !im.naturalWidth) hong(); else im.addEventListener('error', hong, { once: true }); } }), 50);
    return w; };
  // ── Gợi ý làm được: ▶ Làm = mod thu lại, mở đúng bảng game, viền sáng chỗ cần bấm ~4 giây; Bỏ qua = thành dòng thường ──
  const vienSang = (keys) => { const ks = keys.filter(Boolean).map((k) => norm(k)); if (!ks.length) return false;
    for (const e of document.querySelectorAll('button,[role=tab],[title],a,li,b,span')) { if (e.closest('.htt-win,.htt-tip') || !e.offsetParent) continue;
      const t = norm((e.getAttribute('title') || '') + ' ' + (e.textContent || '').slice(0, 80)); if (!ks.some((k) => t.includes(k))) continue;
      const o = e.closest('button,[role=tab],li') || e; o.scrollIntoView({ block: 'center', behavior: 'smooth' });
      const cu = [o.style.outline, o.style.boxShadow]; o.style.outline = '3px solid #e0a020'; o.style.boxShadow = '0 0 0 6px rgba(224,160,32,.35),0 0 18px rgba(224,160,32,.8)';
      setTimeout(() => { o.style.outline = cu[0]; o.style.boxShadow = cu[1]; }, 4200); return true; }
    return false; };
  const lamNut = (label, panel, keys) => btn('▶ ' + label, () => { act('làm: ' + panel); WIN.close(); safe(() => TT.ui.gamePanel(panel));
    let n = 0; const thu = () => { if (safe(() => vienSang(keys), false) || ++n > 10) return; setTimeout(thu, 250); }; setTimeout(thu, 300); }, 'nut-chinh');
  const goiY = (key, node, nut) => { const bo = !!(CFG.boGoiY || {})[key]; if (bo) { node.style.opacity = '.55'; node.style.borderLeftColor = 'transparent'; }
    const b2 = btn(bo ? '↺ Hiện lại' : 'Bỏ qua', () => { CFG.boGoiY = Object.assign({}, CFG.boGoiY); if (bo) delete CFG.boGoiY[key]; else CFG.boGoiY[key] = 1; saveCfg(); act('gợi ý ' + key); rebuildAll(); }, 'nut-nho');
    const r = row(bo ? null : nut, b2); r.style.justifyContent = 'flex-end'; node.append(r); return node; };
  // bảng món của chính game (kit.itemCard) + nguồn, đang có; game không có thì về dạng chữ
  const itemTipNode = (id) => { const k = safe(() => TT.ui.kit.itemCard({ id }), null); if (!(k instanceof Node)) return itemInfo(id);
    const w = el('div', 'display:grid;gap:4px;white-space:normal'); w.append(k); const cx = ctxNow();
    if (cx) { const kinds = [...new Set((srcMap(cx).get(id) || []).map((x) => SOURCE_LABEL[x.kind] || x.kind))]; w.append(el('div', S.sub, (kinds.length ? 'Nguồn: ' + kinds.join(', ') + ' · ' : '') + 'Đang có: ' + ((cx.run.nhanVat.tuiDo || {})[id] || 0))); }
    return w; };
  const itemInfo = (id) => safe(() => { const cx = ctxNow() || { content: TT.game.env.content }; const it = cx.content.items.get(id); if (!it) return id;
    const kinds = cx.run ? [...new Set((srcMap(cx).get(id) || []).map((x) => SOURCE_LABEL[x.kind] || x.kind))] : [];
    return [it.ten, [PHAM[it.pham_cap] ? PHAM[it.pham_cap] + ' phẩm' : '', loaiName(it.loai), it.canh_gioi !== undefined ? 'dùng từ ' + realmName(it.canh_gioi, 0).replace(/ Sơ kỳ$/, '') : ''].filter(Boolean).join(' · '),
      it.mo_ta || '', it.gia ? 'Giá gốc ~' + num(it.gia) + ' linh thạch' : '', kinds.length ? 'Nguồn: ' + kinds.join(', ') : '', cx.run ? 'Đang có: ' + ((cx.run.nhanVat.tuiDo || {})[id] || 0) : ''].filter(Boolean).join('\n'); }, id);
  const input = (ph, val) => { const i = el('input', 'padding:8px 10px;width:100%;box-sizing:border-box;font-size:16px;border:1px solid var(--vien-muc);border-radius:6px;background:var(--giay,#fff);color:var(--muc)'); i.placeholder = ph; i.value = val || ''; i.autocomplete = 'off'; i.setAttribute('enterkeyhint', 'search');
    // nút ✕ xóa chữ: vẽ ở mép phải ô (không bọc thêm thẻ nên không xô lệch bố cục), chạm vào là xóa
    const X = 'url("data:image/svg+xml,' + encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" width="22" height="22"><circle cx="11" cy="11" r="10" fill="#8a7e6b"/><path d="M7 7l8 8M15 7l-8 8" stroke="#fff" stroke-width="2.2" stroke-linecap="round"/></svg>') + '")';
    const ve = () => { const co = !!i.value; i.style.backgroundImage = co ? X : 'none'; i.style.backgroundRepeat = 'no-repeat'; i.style.backgroundPosition = 'right 9px center'; i.style.paddingRight = co ? '40px' : '10px'; };
    i.addEventListener('input', ve); ve();
    i.addEventListener('pointerdown', (e) => { if (!i.value || e.offsetX < i.clientWidth - 40) return; e.preventDefault(); i.value = ''; ve(); i.dispatchEvent(new Event('input', { bubbles: true })); i.dispatchEvent(new Event('change', { bubbles: true })); i.focus(); act('xóa ô tìm'); });
    return i; };
  const HELP = {
    tq: 'Chỉ số của nhân vật mà thanh trên cùng của game không hiện: thiên phú, 7 chỉ số, chỉ số ẩn (tu luyện, đột phá, kháng tâm ma, hộ thể…). Số lấy thẳng từ hàm tính của game.',
    bk: 'Việc nên làm ngay, tính theo đúng tình trạng nhân vật: tỉ lệ đột phá, tâm ma, linh thạch nên tiêu vào đâu. Có thêm nguyên tắc cho người mới và tra thuật ngữ.',
    lich: 'Mọi hẹn và thế cục trong thiên hạ: bí cảnh, đấu giá, cơ duyên sắp tắt, việc nhận, thế cục gần bạn. Chạm Đi tới để đi ngay.',
    do: 'Gõ tên món ở ô tìm, chạm ☆ để canh. Mod tính trước đấu giá 20 năm tới (đúng cách game tạo danh mục) và báo khi quái hay sự kiện mang món xuất hiện.',
    dh: 'Dò hỏi là dịch vụ của tiệm (phường thị, Vạn Bảo, trà trang…). Ở trong tiệm: gõ tên để hỏi nhanh. Ở ngoài: mod chỉ tiệm gần nhất hỏi được thứ bạn cần, và tra địa danh, sự kiện.',
    dibao: 'Đủ 30 dị bảo. Chưa có xếp trước. Mỗi nơi dị bảo đếm từ lần đầu bạn ghé; đủ 300 năm chờ (tính cả hồi) là chắc chắn có. Đã có dị bảo thì game không cho đánh lại boss đó, nhưng boss vẫn có thể rơi dị bảo bạn chưa có ở kiếp này. Tô xanh = đủ điều kiện.',
    nm: 'Mọi người có quan hệ với bạn, kèm ảnh như trong game. Vị trí hiện tại lấy thẳng từ game đang chạy, dù ở xa đến đâu. Kẻ thù tô màu theo độ mạnh. Mod báo khi người quen đột phá, qua đời, kết thù hay kết đạo lữ.',
    gt: 'Bật tắt từng tính năng (chạm vào dòng để đọc giải thích), cỡ khung, phím tắt, bảo vệ mắt, chuyển cài đặt, nhật ký lỗi, nguồn tham khảo, góp ý và ủng hộ.',
    td: 'Tự săn yêu: mod tự đi tới vùng hoang dã hợp màu bạn chọn, lần theo dấu yêu thú và giao chiến, chỉ đánh khi game dự đoán thắng. Màu nào bạn không chọn thì tuyệt đối không đánh. Chọn lại tư chất: thử nhiều kiếp mới tới khi ra linh căn, thể chất bạn muốn.',
    cc: 'Những điều cần lo ngay (thọ, thương thế, kẻ thù ở gần), việc sắp tới và tin mới. Nút Tu luyện có chấm đỏ khi có chuyện.',
    ct: 'Đủ 349 phương chế tạo của game (luyện đan, chế phù, luyện bảo, trận pháp): cần nguyên liệu gì, trong túi có bao nhiêu, mua hay kiếm ở đâu, phí mỗi mẻ, ước tính lời lỗ theo giá gốc của game.',
  };
  // Giải thích: chạm 1 lần vào dòng có gạch chấm / dấu ? để xem; chạm ra ngoài thì đóng. Chỉ có một ô giải thích mỗi lúc, chạm mục khác thì ô cũ tự thay.
  let TIP = null; let TIP_SRC = null;
  // 4.3: máy có chuột — rà vào là hiện giải thích, rời ra là ẩn (rê sang bảng giải thích vẫn giữ); điện thoại vẫn chạm như cũ
  let xoaHL = () => {};   // 4.4: gỡ dấu / chữ hé lộ (gán thật trong khối sự kiện)
  const hoverMo = (node, mo) => { let t = 0; node.addEventListener('pointerenter', (e) => { if (e.pointerType !== 'mouse') return; clearTimeout(t); t = setTimeout(() => safe(() => { if (TIP && TIP_SRC === node) return; mo(e); node._hovT = Date.now(); }), 120); });
    node.addEventListener('pointerleave', (e) => { if (e.pointerType !== 'mouse') return; clearTimeout(t); t = setTimeout(() => { if (TIP && TIP_SRC === node && !TIP.matches(':hover')) hideTip(); }, 60); }); };   // 4.4.4: rời chuột là tắt
  const hideTip = () => { if (TIP) { TIP.remove(); TIP = null; TIP_SRC = null; } };
  const showTip = (anchor, text) => {
    if (!text) return; if (TIP && TIP_SRC === anchor) { if (Date.now() - (anchor._hovT || 0) < 2500) return; hideTip(); return; }   // 4.3: vừa rà mở thì bấm không đóng ngay
    hideTip(); const r = anchor.getBoundingClientRect();
    const box = el('div', 'position:fixed;z-index:2147482600;max-width:min(90vw,340px);padding:8px 10px;border-radius:6px;background:var(--giay,#f3ead6);'
      + 'border:1px solid var(--vien-muc,#6b5a45);box-shadow:0 4px 14px rgba(0,0,0,.3);color:var(--muc,#2a241d);line-height:1.45;white-space:pre-line;pointer-events:none;max-height:70vh;overflow:hidden;' + F(13), text instanceof Node ? null : text);
    if (text instanceof Node) box.append(text);
    box.className = 'htt-tip'; document.body.append(box); const bw = box.offsetWidth; const bh = box.offsetHeight;
    box.style.left = Math.max(6, Math.min(window.innerWidth - bw - 6, r.left)) + 'px';
    box.style.top = (r.bottom + bh + 8 < window.innerHeight ? r.bottom + 6 : Math.max(6, r.top - bh - 6)) + 'px';
    TIP = box; TIP_SRC = anchor; act('xem giải thích');
  };
  let TIP_BOUND = false;
  const bindTips = (root) => {
    if (!TIP_BOUND) { TIP_BOUND = true;
      document.addEventListener('pointerdown', (e) => { if (TIP && !TIP.contains(e.target) && !(TIP_SRC && TIP_SRC.contains(e.target))) hideTip(); }, true);
      window.addEventListener('resize', hideTip); }
    root.addEventListener('click', (e) => {
      const t = e.target.closest && e.target.closest('[data-tip]'); if (!t || !root.contains(t)) return;
      const inter = e.target.closest('button,a,input,select,textarea,label');
      if (inter && inter !== t && t.contains(inter)) return;          // bấm nút trong thẻ: làm việc của nút, không mở giải thích
      showTip(t, t.getAttribute('data-tip'));
    });
  };
  const helpBtn = (text) => { const w = el('span', 'flex:0 0 auto;display:inline-grid;place-items:center;min-width:28px;min-height:28px'); const b = iTip(text); b.style.width = '22px'; b.style.height = '22px'; w.append(b); return w; };
  let SYNC_AT = null;
  const hdr = (title, key, onRefresh) => { const box = el('div', 'display:grid;gap:2px'); const r = el('div', 'display:flex;gap:8px;align-items:center'); r.append(el('span', S.h + ';flex:1;min-width:0', title));
    if (HELP[key]) r.append(helpBtn(HELP[key]));
    box.append(r);
    const run = runNow(); if (run) { const d = new Date(); const sub = el('div', S.sub, 'Đồng bộ với game: năm ' + Math.floor(run.nam) + ' · lúc ' + String(d.getHours()).padStart(2, '0') + ':' + String(d.getMinutes()).padStart(2, '0') + (CFG.tuDongBo ? ' · tự cập nhật' : ''));
      sub.setAttribute('data-tip', 'Mod đọc thẳng dữ liệu kiếp đang chơi. Khi thời gian trôi, đi đường, xong sự kiện hay nạp file save, mod tự cập nhật (nếu bạn không đang gõ). Bấm ⟳ Làm mới để đồng bộ ngay.'); box.append(sub); SYNC_AT = Date.now(); }
    return box; };
  const STAT_TIP = {
    can_cot: 'Căn cốt: tăng khí huyết tối đa và hệ số hồi phục trong trận. Nghề luyện bảo cũng dựa vào căn cốt.',
    than_phap: 'Thân pháp: tăng tốc độ trong trận (cao hơn thì ra tay trước) và giúp đi đường nhanh hơn.',
    than_thuc: 'Thần thức: nhìn xa hơn trên bản đồ (mở sương rộng hơn), dùng trong trận và nghề luyện đan, luyện bảo, trận pháp. Từ 40 trở lên, game hiện tỉ lệ ở một số lựa chọn.',
    ngo_tinh: 'Ngộ tính: tăng tốc độ tu luyện, lĩnh ngộ món trên kinh mạch nhanh hơn; dùng cho luyện đan, trận pháp, điều tra.',
    khi_van: 'Khí vận: tăng cơ may gặp chí bảo, cơ duyên.',
    dao_tam: 'Đạo tâm: giúp chống tâm ma khi đột phá và làm tâm ma tăng chậm hơn.',
    tam_ma: 'Tâm ma: càng cao càng dễ thất bại khi đột phá. Tăng khi làm việc ác. Kinh mạch không cộng được chỉ số này.',
  };
  const OPEN = lsGet('open', {});
  // Khối gập +/−: chỉ dựng nội dung khi mở (đỡ lag máy yếu); nhớ trạng thái
  let CAP = null;   // khi khác null: section cấp trên cùng được gom thành mục con
  const section = (key, title, build, defOpen, sub, ic) => {
    if (CAP) { CAP.push({ key, title, build, sub }); const ph = el('div', 'display:none'); ph.dataset.htt = 'ph'; return ph; }
    const wrap = el('div', S.card + ';padding:0;gap:0');
    const head = el('button', 'display:flex;gap:8px;align-items:center;width:100%;padding:8px 10px;background:none;border:0;cursor:pointer;text-align:left;color:var(--muc);touch-action:manipulation');
    const sign = el('span', 'flex:0 0 16px;display:grid;place-items:center;color:var(--muc-nhat);' + F(13));
    const tbox = el('span', 'flex:1 1 auto;min-width:0;display:grid'); tbox.append(el('span', 'font-weight:700;' + F(13), title)); if (sub) tbox.append(el('span', S.sub, sub));
    head.append(sign); if (ic) head.append(ic); head.append(tbox); head.type = 'button';
    const body = el('div', 'display:grid;gap:5px;padding:0 8px 8px;min-width:0');
    const isOpen = () => (key in OPEN ? OPEN[key] : !!defOpen);
    const draw = () => { sign.textContent = isOpen() ? '▾' : '▸'; body.replaceChildren(); if (isOpen()) { body.style.display = 'grid'; try { build(body); } catch (e) { note(e); body.append(el('div', S.sub, 'Lỗi: ' + (e.message || e))); } } else body.style.display = 'none'; };
    head.onclick = () => { OPEN[key] = !isOpen(); lsSet('open', OPEN); draw(); };
    wrap.append(head, body); draw(); return wrap;
  };
  const kv = (pairs) => { const g = el('div', 'display:grid;grid-template-columns:auto 1fr;gap:3px 12px;' + F(13)); for (const [k, v, tip] of pairs) if (v !== null && v !== undefined && v !== '') { const a = el('span', 'color:var(--muc-nhat)' + (tip ? ';text-decoration:underline dotted;text-underline-offset:3px' : ''), k); const b = el('span', 'color:var(--muc);font-weight:600;text-align:right;min-width:0;overflow-wrap:anywhere', String(v)); if (tip) { a.setAttribute('data-tip', tip); b.setAttribute('data-tip', tip); } g.append(a, b); } return g; };
  const num = (n, d) => (typeof n === 'number' && isFinite(n) ? n.toLocaleString('vi-VN', { maximumFractionDigits: d ?? 0 }) : null);
  const PHAM = ['', 'Phàm', 'Hoàng', 'Huyền', 'Địa', 'Thiên', 'Tiên', 'Thần', 'Nghịch Thiên'];
  const loaiName = (l) => safe(() => C('kernel/labels').TEN_LOAI_ITEM?.[l], null) || l || '';
  const findItems = (ctx, q, max) => {
    const nq = norm(q); if (nq.length < 2) return [];
    const a = []; const b = [];
    for (const it of ctx.content.items.values()) { const n = norm(it.ten); if (n.startsWith(nq)) a.push(it); else if (n.includes(nq) || it.id.includes(nq)) b.push(it); if (a.length >= max) break; }
    return a.concat(b).slice(0, max);
  };
  const toggleWatch = (id, ten) => { const on = CFG.watch.includes(id); CFG.watch = on ? CFG.watch.filter((x) => x !== id) : [id].concat(CFG.watch).slice(0, 20); saveCfg(); AUC.sig = ''; DATA_VER++; /* tm3: mục Canh đồ vẽ lại ngay */ toast(on ? 'Đã bỏ canh ' + ten + '.' : '🐾 Đang canh ' + ten + '.'); return !on; };
  const ghimSlot = (ctx, slot, label) => { const nm = placeName(ctx, slot); const ty = travelY(ctx, slot); const lv = safe(() => regionLevel(ctx, slot), null);
    WIN.close(); safe(() => TT.hud.setState((st) => ({ bayToi: { slot, n: ((st.bayToi && st.bayToi.n) || 0) + 1 }, guide: { slot, label: label || nm } })));
    act('ghim ' + slot + (typeof ty === 'number' ? ' · ' + diMat(ty) : '') + (lv ? ' · ' + lv : '')); };
  /* 4.6.3: nơi còn phủ mây — đi dần tới chỗ đã mở gần nó nhất, game tự mở mây quanh chỗ mới tới, lặp lại; không tiến thêm thì báo */
  let DI_MAY = null;
  function diMay() { const D = DI_MAY; if (!D) return; const ctx = ctxNow(); if (!ctx) return; const r = ctx.run; if (r.active || r.tran) { setTimeout(diMay, 2500); return; }
    if (daMo(D.slot)) { DI_MAY = null; try { TT.game.travelTo(D.slot); } catch (e) { toast(String(e.message || e)); } return; }
    let b = null; for (const s0 of r.daKhamPha) { if (s0 === r.viTri || !daMo(s0)) continue; const k = travelBetween(ctx, s0, D.slot); if (k === null) continue; if (!b || k < b.k) b = { s0, k }; }
    if (!b || b.k >= D.d - 0.01 || ++D.n > 12) { DI_MAY = null; toast('Nơi đó còn phủ mây, chưa tìm được đường mở tới. Đi khám phá quanh đó trước.'); return; }
    D.d = b.k; try { TT.game.travelTo(b.s0); } catch (e) { DI_MAY = null; toast(String(e.message || e)); return; } setTimeout(diMay, 1500); }
  const goBtn = (ctx, slot) => (slot && CFG.diToi !== 'di' ? btn('📍 Đi tới', () => ghimSlot(ctx, slot), 'nut-nho') : slot && explored(ctx, slot) ? btn('📍 Đi tới', async () => {
    const w = WIN.el; if (w) w.style.display = 'none';   // hộp xác nhận của game nằm dưới cửa sổ mod: ẩn tạm
    const ok = await safe(() => TT.ui.confirm({ title: 'Đi tới ' + placeName(ctx, slot) + '?', text: 'Đường đi khoảng ' + yrs(travelY(ctx, slot) || 0) + '. Có thể gặp biến cố giữa đường.', ok: 'Đi' }), Promise.resolve(false));
    if (ok) { WIN.close(); if (daMo(slot)) { try { TT.game.travelTo(slot); } catch (e) { toast(String(e.message || e)); } } else { DI_MAY = { slot, n: 0, d: 1e9 }; diMay(); } } else if (w && WIN.el === w) w.style.display = 'flex';
  }, 'nut-nho') : null);
  // Bảng tính năng: thêm tính năng mới = thêm một dòng ở đây + một hàm trong VIEWS (+ NEEDS nếu cần hàm game). Phần khác không phải sửa.
  const TABS = [['tq', '🏠', 'Tổng quan'], ['bk', '🎯', 'Bí kíp'], ['td', '🗡', 'Tự động'], ['do', '🔎', 'Tìm đồ'], ['ct', '📜', 'Công thức'],
    ['lich', '🗓', 'Lịch'], ['dibao', '✨', 'Dị bảo'], ['dh', '🏪', 'Dò hỏi'], ['nm', '👥', 'Quan hệ'], ['uh', '🙏', 'Ủng hộ'], ['gt', '⚙', 'Cài đặt']];
  const TAB_GI = { tq: 'home', bk: 'book-open', td: 'crosshair', do: 'search', ct: 'flask', lich: 'clock', dibao: 'gem', dh: 'store', nm: 'users', uh: 'heart', gt: 'gear' };
  const SUBTAB = new Set(['tq', 'bk', 'td', 'do', 'lich', 'dh', 'nm', 'gt']);   // thẻ dùng hàng mục con ngang
  const MAIN_LABEL = { bk: 'Mục tiêu', do: 'Canh đồ', gt: 'Chung' };   // thẻ khác: phần chung luôn hiện ở trên mục con
  const LIMIT = 40;

  // Thanh công cụ do người chơi chọn: bật / tắt / đổi thứ tự. Cài đặt luôn có (để còn chỉnh lại).
  const tabsOn = () => { const ok = new Set(TABS.map((t) => t[0])); let l = (Array.isArray(CFG.tabs) ? CFG.tabs : TABS.map((t) => t[0])).filter((k) => ok.has(k)); l = [...new Set(l)]; if (!l.includes('gt')) l.push('gt'); return l; };
  const tabLabel = (k) => (TABS.find((t) => t[0] === k) || [0, '', k])[2];
  const tabIcon = (k) => (TABS.find((t) => t[0] === k) || [0, '•'])[1];
  const GI = {}; let GI_BUSY = false;
  const loadGameIcons = (after) => { if (GI_BUSY || !TT?.ui?.kit?.icon || !document.body) return; GI_BUSY = true;
    const hold = el('div', 'position:fixed;left:-999px;top:-999px;width:1px;height:1px;overflow:hidden;pointer-events:none'); document.body.append(hold);
    const names = [...new Set(Object.values(TAB_GI).concat(['refresh', 'message', 'close', 'lock', 'info']))];
    for (const n of names) { const e = safe(() => TT.ui.kit.icon({ name: n, size: 18 }), null); if (e) { e.dataset.n = n; hold.append(e); } }
    let tries = 0; const grab = () => { tries++; for (const e of hold.children) { if (e.innerHTML && !GI[e.dataset.n]) GI[e.dataset.n] = e.innerHTML; }
      if (Object.keys(GI).length < names.length && tries < 20) setTimeout(grab, 150); else { hold.remove(); if (after) safe(after); } };
    setTimeout(grab, 120); };
  const gicon = (name, fb, size) => { const w = el('span', 'display:inline-grid;place-items:center;width:' + (size || 18) + 'px;height:' + (size || 18) + 'px;line-height:1;flex:0 0 auto;' + F(size ? size - 2 : 16)); if (GI[name]) w.innerHTML = GI[name]; else w.textContent = fb || '•'; return w; };
  // Mọi khung mod đang mở (cửa sổ nổi, bảng của game) để tự đồng bộ khi game đổi
  const LIVE = new Set();
  const scrollBox = (n) => { for (let p = n && n.parentElement; p; p = p.parentElement) { const o = getComputedStyle(p).overflowY; if ((o === 'auto' || o === 'scroll') && p.scrollHeight > p.clientHeight) return p; } return null; };
  let lastAuto = 0; let LAST_TOUCH = 0;
  const touched = () => { LAST_TOUCH = Date.now(); };
  const autoSync = () => {
    if (!CFG.tuDongBo) return; const now = Date.now(); if (now - lastAuto < 1200) { clearTimeout(autoSync._t); autoSync._t = setTimeout(autoSync, 1300); return; } lastAuto = now;
    for (const v of [...LIVE]) {
      if (!v.root.isConnected) { LIVE.delete(v); continue; }
      const f = document.activeElement; if (f && v.root.contains(f) && /INPUT|TEXTAREA|SELECT/.test(f.tagName)) continue;   // đang gõ: không làm phiền
      if (TIP && v.root.contains(TIP_SRC)) continue;
      if (Date.now() - LAST_TOUCH < 2500) { clearTimeout(autoSync._t); autoSync._t = setTimeout(autoSync, 2600); continue; }   // đang cuộn / chạm: chờ xong mới cập nhật
      safe(() => v.redraw(true));
    }
  };
  const rebuildAll = () => { for (const v of [...LIVE]) { if (!v.root.isConnected) { LIVE.delete(v); continue; } const h = v.root.parentElement; LIVE.delete(v); if (WIN.el && WIN.el.contains(v.root)) continue; v.root.remove(); if (h) render(h); } if (WIN.el) WIN.open(); };

/*@HET kieu_cau_hinh*/
/*@KHOI bo_cuc v1*/
  // ═════ BỐ CỤC v2.0: 5 NHÓM Ở DƯỚI (vùng ngón cái) + HÀNG MỤC Ở TRÊN + NỘI DUNG Ở GIỮA ═════
  const ownDongPhu = (ctx) => !!ctx && Object.values(ctx.run.noiChon || {}).some((v) => v && v.chuNhan === 'nguoi_choi' && v.dongPhu);
  const ownPhapBao = (ctx) => !!ctx && (!!ctx.run.nhanVat.natal || Object.keys(ctx.run.nhanVat.tuiDo || {}).some((id) => safe(() => ctx.content.items.get(id)?.loai === 'phap_khi', false)));
  const ownPet = (ctx) => !!ctx && ((ctx.run.nhanVat.familiars || []).length > 0 || Object.keys(ctx.run.nhanVat.tuiDo || {}).some((id) => safe(() => ctx.content.items.get(id)?.loai === 'trung_thu', false)));
  const ownSect = (ctx) => !!ctx && !!safe(() => G().tongMonView && G().tongMonView(), null);
  const GROUPS = [
    { k: 'tl', ten: 'Tu luyện', ic: 'tl', gi: 'ascend', items: [
      { k: 'mt', ten: 'Lộ trình', ic: 'i_mt', parts: [['bk', ['bk_cn'], '_main'], ['tq', ['tq_moi']]], help: 'bk' },
      { k: 'nv', ten: 'Nhân vật', ic: 'i_nv', v: 'tq', secs: ['tq_cg', 'tq_tp', 'tq_cs', 'tq_an'], help: 'tq' },
      { k: 'km', ten: 'Kinh mạch', ic: 'x_swirl', v: 'km', whole: true },
      { k: 'dp', ten: 'Động phủ', ic: 'i_dp', v: 'tq', secs: ['tq_dp'], show: ownDongPhu },
      { k: 'pb', ten: 'Pháp bảo', ic: 'i_pb', v: 'pbv', whole: true, show: ownPhapBao },
      { k: 'nl', ten: 'Ngự linh', ic: 'i_nl', v: 'nlv', whole: true, show: ownPet } ] },
    { k: 'td', ten: 'Tự động', ic: 'td', gi: 'war', items: [
      { k: 'hop', ten: 'Hộp tin', ic: 'i_hop', v: 'hop', whole: true },
      { k: 'san', ten: 'Tự Săn', ic: 'i_san', parts: [['td', ['td_san', 'td_tm', 'td_cd', 'td_luat']]], help: 'td' },
      { k: 'rr', ten: 'Luân Hồi', ic: 'i_rr', v: 'td', secs: ['td_rr'], help: 'td' } ] },
    { k: 'tim', ten: 'Tìm đồ', ic: 'do', gi: 'treasury', items: [
      { k: 'canh', ten: 'Canh đồ', ic: 'i_canh', v: 'do', sec: '_main', help: 'do' },
      { k: 'db', ten: 'Dị bảo', ic: 'i_db', v: 'dibao', whole: true },
      { k: 'tk', ten: 'Tìm', ic: 'i_tra', v: 'timc', whole: true },
      { k: 'ct', ten: 'Chế tạo', ic: 'i_ct', v: 'ct', whole: true },
      { k: 'tui', ten: 'Túi đồ', ic: 'x_bag', v: 'tui', whole: true } ] },
    { k: 'th', ten: 'Hồng Trần', ic: 'gh', gi: 'banner', items: [
      { k: 'qd', ten: 'Quanh đây', ic: 'i_qd', parts: [['qdv', null, null, null, true], ['tim', ['tim_lk']]] },
      { k: 'bc', ten: 'Bí cảnh', ic: 'x_globe', parts: [['bc', null, null, null, true]] },
      { k: 'nm', ten: 'Quan hệ', ic: 'i_nm', v: 'nm', chips: '*' },
      { k: 'tm', ten: 'Tông môn', ic: 'i_tm', parts: [['tmv', null, null, null, true], ['tim', ['tim_tm']]] } ] },
    { k: 'them', ten: 'Thêm', ic: 'bk', gi: 'build', items: [
      { k: 'gt', ten: 'Cài đặt', ic: 'i_gt', v: 'gt', sec: '_main', secs: ['gt_kiep', 'gt_an', 'gt_luu', 'gt_dev'] },
      { k: 'mat', ten: 'Bảo vệ mắt', ic: 'i_kinh', v: 'mat', whole: true },
      { k: 'hd', ten: 'Hướng dẫn', ic: 'i_hd', v: 'gt', secs: ['gt_tour', 'gt_codi', 'gt_hd', 'gt_moi'] },
      { k: 'uh', ten: 'Ủng Hộ', ic: 'i_uh', v: 'uh', whole: true } ] },
  ];
  const itemShown = (it, ctx) => !it.show || !!safe(() => it.show(ctx), true);
  // Tự chọn giao diện theo thiết bị: điện thoại (chạm, màn hẹp) · máy tính bảng · máy tính (chuột, màn rộng)
  const thietBi = () => { const w = window.innerWidth, h = window.innerHeight; const touch = safe(() => matchMedia('(pointer:coarse)').matches, false);
    if (touch && Math.min(w, h) < 600) return 'dt'; if (touch) return 'tb'; return w >= 1100 ? 'pc' : 'tb'; };
  const autoLook = () => { if (CFG.tuThietBi === false) return; const d = thietBi(); CFG.size = d === 'dt' ? 's' : d === 'tb' ? 'm' : 'l'; CFG.boCuc = d === 'pc' ? 'trai' : 'duoi'; };
  autoLook(); { let rt = null; window.addEventListener('resize', () => { if (CFG.tuThietBi === false) return; clearTimeout(rt); rt = setTimeout(() => { const s0 = CFG.size + CFG.boCuc; autoLook(); if (s0 !== CFG.size + CFG.boCuc) safe(rebuildAll); }, 400); }); }
  const OLD_TAB = { tq: ['tl', 'nv'], bk: ['tl', 'mt'], td: ['td', 'san'], do: ['tim', 'canh'], ct: ['tim', 'ct'], dh: ['tim', 'canh'], lich: ['th', 'qd'], dibao: ['tim', 'db'], nm: ['th', 'nm'], uh: ['them', 'uh'], gt: ['them', 'gt'] };
  CFG.sub = CFG.sub || {}; if (!CFG.sub.g_tim) CFG.sub.g_tim = 'tk';
  if (!CFG.nhom || !GROUPS.some((g) => g.k === CFG.nhom)) { const o = OLD_TAB[CFG.tab]; CFG.nhom = o ? o[0] : 'tl'; if (o) CFG.sub['g_' + o[0]] = o[1]; }
/*@HET bo_cuc*/
/*@KHOI bieu_tuong v1*/
  // ── Bộ biểu tượng thủy mặc của mod (vẽ bằng mã, nhẹ, không cần tải ảnh) ──
  const INK = '<svg xmlns="http://www.w3.org/2000/svg" width="0" height="0" style="position:absolute" aria-hidden="true"><defs>'
    + '<filter id="htt-ink" x="-10%" y="-10%" width="120%" height="120%"><feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves="2" seed="3" result="n"/><feDisplacementMap in="SourceGraphic" in2="n" scale="0.9"/></filter>'
    + '<symbol id="htt-i-tl" viewBox="0 0 32 32"><g filter="url(#htt-ink)"><circle cx="16" cy="16" r="11" fill="none" stroke="var(--htt-muc,#2b2b2b)" stroke-width="2.4"/><path d="M16 5 A11 11 0 0 1 16 27 A5.5 5.5 0 0 1 16 16 A5.5 5.5 0 0 0 16 5 Z" fill="var(--htt-muc,#2b2b2b)"/></g><circle cx="16" cy="10.5" r="1.8" fill="var(--giay,#f0e9d6)"/><circle cx="16" cy="21.5" r="1.8" fill="var(--htt-son,#a8322a)"/></symbol>'
    + '<symbol id="htt-i-td" viewBox="0 0 32 32"><g filter="url(#htt-ink)" fill="none" stroke="var(--htt-muc,#2b2b2b)" stroke-linecap="round"><path d="M6 26 L24 6" stroke-width="2.6"/><path d="M26 26 L8 6" stroke-width="2.6"/><path d="M9 19 L13 23 M23 19 L19 23" stroke-width="2.2"/></g><circle cx="16" cy="16" r="2" fill="var(--htt-son,#a8322a)"/><path d="M5 27 l-1.5 1.5 M27 27 l1.5 1.5" stroke="var(--htt-son,#a8322a)" stroke-width="2" stroke-linecap="round"/></symbol>'
    + '<symbol id="htt-i-do" viewBox="0 0 32 32"><g filter="url(#htt-ink)" fill="none" stroke="var(--htt-muc,#2b2b2b)" stroke-linecap="round"><circle cx="13.5" cy="13.5" r="8" stroke-width="2.6"/><path d="M19.5 19.5 L27 27" stroke-width="3.2"/><path d="M9.5 11 Q11 8.5 14 8.5" stroke-width="1.4"/></g><circle cx="13.5" cy="13.5" r="2.2" fill="var(--htt-son,#a8322a)"/></symbol>'
    + '<symbol id="htt-i-lich" viewBox="0 0 32 32"><g filter="url(#htt-ink)" fill="none" stroke="var(--htt-muc,#2b2b2b)" stroke-linecap="round" stroke-linejoin="round"><path d="M2 26 L10 15 L15 21 L20 13 L30 26" stroke-width="2.4"/><path d="M8 26 Q16 23 24 26" stroke-width="1.5" opacity=".6"/></g><circle cx="23" cy="7.5" r="4" fill="var(--htt-son,#a8322a)"/></symbol>'
    + '<symbol id="htt-i-bk" viewBox="0 0 32 32"><g filter="url(#htt-ink)" fill="none" stroke="var(--htt-muc,#2b2b2b)" stroke-linecap="round"><rect x="6" y="5" width="20" height="22" rx="1.5" stroke-width="2"/><path d="M4 6.5 Q6 3 8 6.5 V26 Q6 29 4 26 Z" stroke-width="2.2" fill="#e5dcc4"/><path d="M12 10 V22 M16 10 V18 M20 10 V22" stroke-width="1.6"/></g><rect x="19" y="21" width="5" height="5" rx=".6" fill="var(--htt-son,#a8322a)"/></symbol>'
    + '<symbol id="htt-i-gh" viewBox="0 0 32 32"><g filter="url(#htt-ink)" fill="none" stroke="var(--htt-muc,#2b2b2b)" stroke-linecap="round" stroke-linejoin="round"><path d="M2 15 L8 8 L12 12 L17 5.5 L23 12.5" stroke-width="2.3"/><path d="M2 21 Q7 18.6 12 21 T22 21 T30 20" stroke-width="2"/><path d="M4 27 Q9 24.6 14 27 T24 27" stroke-width="1.5" opacity=".55"/><path d="M16 16.2 H27.5 L25.3 19 H18.2 Z" fill="var(--htt-muc,#2b2b2b)" stroke-width="1.4"/><path d="M21.5 16.2 V10.5 L25 14.6" stroke-width="1.4"/></g><circle cx="27" cy="6" r="3" fill="var(--htt-son,#a8322a)"/></symbol>'
    + '<symbol id="htt-i-i_mt" viewBox="0 0 32 32"><g filter="url(#htt-ink)" fill="none" stroke="var(--htt-muc,#2b2b2b)" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><circle cx="15" cy="17" r="10"/><circle cx="15" cy="17" r="4.5"/><path d="M15 17 L27 5 M22 5 H27 V10"/></g><circle cx="15" cy="17" r="1.8" fill="var(--htt-son,#a8322a)"/></symbol><symbol id="htt-i-i_nv" viewBox="0 0 32 32"><g filter="url(#htt-ink)" fill="none" stroke="var(--htt-muc,#2b2b2b)" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><circle cx="16" cy="10" r="5"/><path d="M6 28 Q7 18 16 18 Q25 18 26 28"/></g><circle cx="16" cy="23" r="1.6" fill="var(--htt-son,#a8322a)"/></symbol><symbol id="htt-i-i_dp" viewBox="0 0 32 32"><g filter="url(#htt-ink)" fill="none" stroke="var(--htt-muc,#2b2b2b)" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 28 H28 M7 28 V16 Q16 4 25 16 V28 M12 28 V20 Q16 15 20 20 V28"/></g><circle cx="16" cy="10" r="1.6" fill="var(--htt-son,#a8322a)"/></symbol><symbol id="htt-i-i_pb" viewBox="0 0 32 32"><g filter="url(#htt-ink)" fill="none" stroke="var(--htt-muc,#2b2b2b)" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M7 25 L23 9 M23 9 L26 6 M19 7 L25 13 M6 22 L10 26 M5 27 L7 25"/></g><circle cx="24.5" cy="7.5" r="1.6" fill="var(--htt-son,#a8322a)"/></symbol><symbol id="htt-i-i_nl" viewBox="0 0 32 32"><g filter="url(#htt-ink)" fill="none" stroke="var(--htt-muc,#2b2b2b)" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><ellipse cx="16" cy="21" rx="6" ry="5"/><circle cx="8.5" cy="13.5" r="2.4"/><circle cx="13.5" cy="9" r="2.4"/><circle cx="19" cy="9" r="2.4"/><circle cx="24" cy="13.5" r="2.4"/></g><circle cx="16" cy="21" r="1.6" fill="var(--htt-son,#a8322a)"/></symbol><symbol id="htt-i-i_cn" viewBox="0 0 32 32"><g filter="url(#htt-ink)" fill="none" stroke="var(--htt-muc,#2b2b2b)" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M5 7 Q11 5 16 8 Q21 5 27 7 V26 Q21 24 16 27 Q11 24 5 26Z M16 8 V27"/></g><rect x="20" y="10" width="3" height="4" fill="var(--htt-son,#a8322a)"/></symbol><symbol id="htt-i-i_hop" viewBox="0 0 32 32"><g filter="url(#htt-ink)" fill="none" stroke="var(--htt-muc,#2b2b2b)" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M9 22 V14 Q9 7 16 7 Q23 7 23 14 V22 L26 25 H6Z M13 27 Q16 30 19 27 M16 4 V7"/></g><circle cx="23" cy="9" r="2.2" fill="var(--htt-son,#a8322a)"/></symbol><symbol id="htt-i-i_san" viewBox="0 0 32 32"><g filter="url(#htt-ink)" fill="none" stroke="var(--htt-muc,#2b2b2b)" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M6 26 L22 10 M18 8 L24 8 L24 14 M8 18 L14 24"/><path d="M4 9 Q8 5 12 8 M20 25 Q24 28 28 23"/></g><circle cx="22" cy="10" r="1.7" fill="var(--htt-son,#a8322a)"/></symbol><symbol id="htt-i-i_nk" viewBox="0 0 32 32"><g filter="url(#htt-ink)" fill="none" stroke="var(--htt-muc,#2b2b2b)" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M8 5 H24 V27 H8Z M12 11 H20 M12 16 H20 M12 21 H17"/></g><circle cx="21" cy="22" r="1.7" fill="var(--htt-son,#a8322a)"/></symbol><symbol id="htt-i-i_rr" viewBox="0 0 32 32"><g filter="url(#htt-ink)" fill="none" stroke="var(--htt-muc,#2b2b2b)" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M26 16 A10 10 0 1 1 22 8 M22 3 V8 H27"/><path d="M16 11 Q20 16 16 21 Q12 16 16 11Z"/></g><circle cx="16" cy="16" r="1.6" fill="var(--htt-son,#a8322a)"/></symbol><symbol id="htt-i-i_canh" viewBox="0 0 32 32"><g filter="url(#htt-ink)" fill="none" stroke="var(--htt-muc,#2b2b2b)" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 16 Q16 5 28 16 Q16 27 4 16Z"/><circle cx="16" cy="16" r="4"/></g><circle cx="16" cy="16" r="1.6" fill="var(--htt-son,#a8322a)"/></symbol><symbol id="htt-i-i_db" viewBox="0 0 32 32"><g filter="url(#htt-ink)" fill="none" stroke="var(--htt-muc,#2b2b2b)" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M16 4 L26 12 L16 28 L6 12Z M6 12 H26 M12 12 L16 28 L20 12 M11 4.5 L12 12 M21 4.5 L20 12"/></g><circle cx="16" cy="9" r="1.5" fill="var(--htt-son,#a8322a)"/></symbol><symbol id="htt-i-i_ct" viewBox="0 0 32 32"><g filter="url(#htt-ink)" fill="none" stroke="var(--htt-muc,#2b2b2b)" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M8 13 H24 L22 26 Q16 29 10 26Z M11 13 Q11 7 16 7 Q21 7 21 13 M5 29 H27"/></g><path d="M14 20 q2 -4 4 0" stroke="var(--htt-son,#a8322a)" stroke-width="1.8" fill="none"/></symbol><symbol id="htt-i-i_tra" viewBox="0 0 32 32"><g filter="url(#htt-ink)" fill="none" stroke="var(--htt-muc,#2b2b2b)" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><circle cx="13" cy="13" r="8"/><path d="M19 19 L27 27"/></g><circle cx="13" cy="13" r="1.8" fill="var(--htt-son,#a8322a)"/></symbol><symbol id="htt-i-i_qd" viewBox="0 0 32 32"><g filter="url(#htt-ink)" fill="none" stroke="var(--htt-muc,#2b2b2b)" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><circle cx="16" cy="16" r="11"/><path d="M16 5 V8 M16 24 V27 M5 16 H8 M24 16 H27 M12 20 L14 14 L20 12 L18 18Z"/></g><circle cx="16" cy="16" r="1.6" fill="var(--htt-son,#a8322a)"/></symbol><symbol id="htt-i-i_nm" viewBox="0 0 32 32"><g filter="url(#htt-ink)" fill="none" stroke="var(--htt-muc,#2b2b2b)" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><circle cx="11" cy="11" r="4"/><circle cx="22" cy="12" r="3.4"/><path d="M3 26 Q4 18 11 18 Q18 18 19 26 M18 19 Q22 17 26 19 Q29 21 29 26"/></g><circle cx="16.5" cy="22" r="1.5" fill="var(--htt-son,#a8322a)"/></symbol><symbol id="htt-i-i_tm" viewBox="0 0 32 32"><g filter="url(#htt-ink)" fill="none" stroke="var(--htt-muc,#2b2b2b)" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 12 Q16 4 28 12 M7 12 V20 M25 12 V20 M3 20 Q16 14 29 20 M9 20 V28 M23 20 V28 M5 28 H27 M14 28 V23 H18 V28"/></g><circle cx="16" cy="9" r="1.6" fill="var(--htt-son,#a8322a)"/></symbol><symbol id="htt-i-i_gt" viewBox="0 0 32 32"><g filter="url(#htt-ink)" fill="none" stroke="var(--htt-muc,#2b2b2b)" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><circle cx="16" cy="16" r="5"/><path d="M16 3 V8 M16 24 V29 M3 16 H8 M24 16 H29 M7 7 L10.5 10.5 M21.5 21.5 L25 25 M7 25 L10.5 21.5 M21.5 10.5 L25 7"/></g><circle cx="16" cy="16" r="1.6" fill="var(--htt-son,#a8322a)"/></symbol><symbol id="htt-i-i_kinh" viewBox="0 0 32 32"><g filter="url(#htt-ink)" fill="none" stroke="var(--htt-muc,#2b2b2b)" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><circle cx="9.5" cy="18" r="5.5"/><circle cx="22.5" cy="18" r="5.5"/><path d="M15 17 Q16 15.5 17 17 M4 17 L2.5 11 M28 17 L29.5 11"/></g><circle cx="22.5" cy="18" r="1.4" fill="var(--htt-son,#a8322a)"/></symbol><symbol id="htt-i-i_hd" viewBox="0 0 32 32"><g filter="url(#htt-ink)" fill="none" stroke="var(--htt-muc,#2b2b2b)" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M7 5 H22 L26 9 V27 H7Z M22 5 V9 H26 M12 14 Q12 10 16 10 Q20 10 20 13 Q20 16 16 17 V19"/></g><circle cx="16" cy="23" r="1.6" fill="var(--htt-son,#a8322a)"/></symbol><symbol id="htt-i-i_uh" viewBox="0 0 32 32"><g filter="url(#htt-ink)" fill="none" stroke="var(--htt-muc,#2b2b2b)" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M16 27 Q4 19 5 11 Q6 5 11 5 Q14 5 16 9 Q18 5 21 5 Q26 5 27 11 Q28 19 16 27Z"/></g><circle cx="16" cy="15" r="1.8" fill="var(--htt-son,#a8322a)"/></symbol><symbol id="htt-i-x_dd" viewBox="0 0 32 32"><g filter="url(#htt-ink)" fill="none" stroke="var(--htt-muc,#2b2b2b)" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><circle cx="16" cy="14" r="9"/><path d="M9 27 H23 M11 23 L13 27 M21 23 L19 27"/></g><path d="M12 12 q3 -4 6 0" stroke="var(--htt-son,#a8322a)" stroke-width="2" fill="none"/></symbol><symbol id="htt-i-x_up" viewBox="0 0 32 32"><g filter="url(#htt-ink)" fill="none" stroke="var(--htt-muc,#2b2b2b)" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M16 28 V6 M9 13 L16 6 L23 13 M6 28 H26"/></g><circle cx="16" cy="20" r="2" fill="var(--htt-son,#a8322a)"/></symbol><symbol id="htt-i-x_gem" viewBox="0 0 32 32"><g filter="url(#htt-ink)" fill="none" stroke="var(--htt-muc,#2b2b2b)" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M10 6 H22 L27 12 L16 27 L5 12Z M5 12 H27 M12 12 L16 27 L20 12"/></g><circle cx="16" cy="9" r="1.6" fill="var(--htt-son,#a8322a)"/></symbol><symbol id="htt-i-x_wall" viewBox="0 0 32 32"><g filter="url(#htt-ink)" fill="none" stroke="var(--htt-muc,#2b2b2b)" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><rect x="5" y="7" width="22" height="18"/><path d="M5 13 H27 M5 19 H27 M12 7 V13 M20 13 V19 M12 19 V25"/></g><circle cx="22" cy="10" r="1.6" fill="var(--htt-son,#a8322a)"/></symbol><symbol id="htt-i-x_band" viewBox="0 0 32 32"><g filter="url(#htt-ink)" fill="none" stroke="var(--htt-muc,#2b2b2b)" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M7 21 L21 7 Q25 3 28 6 Q31 9 26 13 L12 27 Q8 31 5 28 Q2 25 7 21Z M12 14 L19 21"/></g><circle cx="16" cy="16" r="1.5" fill="var(--htt-son,#a8322a)"/></symbol><symbol id="htt-i-x_swirl" viewBox="0 0 32 32"><g filter="url(#htt-ink)" fill="none" stroke="var(--htt-muc,#2b2b2b)" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M16 16 Q16 12 19 13 Q23 15 21 19 Q18 24 12 21 Q6 17 9 11 Q13 4 21 6 Q29 9 27 18"/></g><circle cx="16" cy="16" r="1.6" fill="var(--htt-son,#a8322a)"/></symbol><symbol id="htt-i-x_lotus" viewBox="0 0 32 32"><g filter="url(#htt-ink)" fill="none" stroke="var(--htt-muc,#2b2b2b)" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M16 25 Q9 19 11 10 Q16 14 16 25 Q16 14 21 10 Q23 19 16 25Z M16 25 Q6 25 4 16 Q9 16 13 21 M16 25 Q26 25 28 16 Q23 16 19 21 M6 28 H26"/></g><circle cx="16" cy="15" r="1.5" fill="var(--htt-son,#a8322a)"/></symbol><symbol id="htt-i-x_heart" viewBox="0 0 32 32"><g filter="url(#htt-ink)" fill="none" stroke="var(--htt-muc,#2b2b2b)" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M16 27 Q4 19 5 11 Q6 5 11 5 Q14 5 16 9 Q18 5 21 5 Q26 5 27 11 Q28 19 16 27Z"/></g><circle cx="16" cy="15" r="1.8" fill="var(--htt-son,#a8322a)"/></symbol><symbol id="htt-i-x_shop" viewBox="0 0 32 32"><g filter="url(#htt-ink)" fill="none" stroke="var(--htt-muc,#2b2b2b)" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 12 L7 5 H25 L28 12 Q25 16 22 12 Q19 16 16 12 Q13 16 10 12 Q7 16 4 12Z M6 14 V27 H26 V14 M13 27 V20 H19 V27"/></g><circle cx="16" cy="9" r="1.4" fill="var(--htt-son,#a8322a)"/></symbol><symbol id="htt-i-x_ham" viewBox="0 0 32 32"><g filter="url(#htt-ink)" fill="none" stroke="var(--htt-muc,#2b2b2b)" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M5 27 L17 15 M13 7 L21 15 L25 11 L17 3Z"/></g><circle cx="19" cy="9" r="1.4" fill="var(--htt-son,#a8322a)"/></symbol><symbol id="htt-i-x_pin" viewBox="0 0 32 32"><g filter="url(#htt-ink)" fill="none" stroke="var(--htt-muc,#2b2b2b)" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M16 28 Q7 18 7 12 A9 9 0 0 1 25 12 Q25 18 16 28Z"/></g><circle cx="16" cy="12" r="3" fill="var(--htt-son,#a8322a)"/></symbol><symbol id="htt-i-x_warn" viewBox="0 0 32 32"><g filter="url(#htt-ink)" fill="none" stroke="var(--htt-muc,#2b2b2b)" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M16 4 L29 27 H3Z M16 12 V19"/></g><circle cx="16" cy="23" r="1.6" fill="var(--htt-son,#a8322a)"/></symbol><symbol id="htt-i-x_gift" viewBox="0 0 32 32"><g filter="url(#htt-ink)" fill="none" stroke="var(--htt-muc,#2b2b2b)" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12 H27 V17 H5Z M7 17 V28 H25 V17 M16 12 V28 M16 12 Q10 4 8 8 Q7 12 16 12 Q22 4 24 8 Q25 12 16 12"/></g><circle cx="16" cy="20" r="1.4" fill="var(--htt-son,#a8322a)"/></symbol><symbol id="htt-i-x_out" viewBox="0 0 32 32"><g filter="url(#htt-ink)" fill="none" stroke="var(--htt-muc,#2b2b2b)" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M6 18 V27 H26 V18 M16 21 V5 M10 11 L16 5 L22 11"/></g><circle cx="16" cy="24" r="1.4" fill="var(--htt-son,#a8322a)"/></symbol><symbol id="htt-i-x_scale" viewBox="0 0 32 32"><g filter="url(#htt-ink)" fill="none" stroke="var(--htt-muc,#2b2b2b)" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M16 5 V27 M9 27 H23 M6 9 H26 M6 9 L3 18 Q6 21 9 18 Z M26 9 L23 18 Q26 21 29 18Z"/></g><circle cx="16" cy="6" r="1.6" fill="var(--htt-son,#a8322a)"/></symbol><symbol id="htt-i-x_list" viewBox="0 0 32 32"><g filter="url(#htt-ink)" fill="none" stroke="var(--htt-muc,#2b2b2b)" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M8 5 H24 V27 H8Z M12 11 H20 M12 16 H20 M12 21 H17"/></g><circle cx="21" cy="22" r="1.6" fill="var(--htt-son,#a8322a)"/></symbol><symbol id="htt-i-x_bird" viewBox="0 0 32 32"><g filter="url(#htt-ink)" fill="none" stroke="var(--htt-muc,#2b2b2b)" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 15 Q9 9 15 15 Q21 9 29 13 Q22 15 19 21 Q14 25 8 22 Q12 19 15 15"/></g><circle cx="24" cy="12.5" r="1.2" fill="var(--htt-son,#a8322a)"/></symbol><symbol id="htt-i-x_skull" viewBox="0 0 32 32"><g filter="url(#htt-ink)" fill="none" stroke="var(--htt-muc,#2b2b2b)" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M7 18 Q4 5 16 5 Q28 5 25 18 L22 21 V26 H10 V21Z M13 26 V22 M19 26 V22"/><circle cx="12" cy="14" r="2.2"/><circle cx="20" cy="14" r="2.2"/></g><circle cx="16" cy="18.5" r="1.2" fill="var(--htt-son,#a8322a)"/></symbol><symbol id="htt-i-x_run" viewBox="0 0 32 32"><g filter="url(#htt-ink)" fill="none" stroke="var(--htt-muc,#2b2b2b)" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12 H14 M3 17 H12 M6 22 H13 M15 16 L27 16 M21 10 L27 16 L21 22"/></g><circle cx="27" cy="16" r="1.5" fill="var(--htt-son,#a8322a)"/></symbol><symbol id="htt-i-x_back" viewBox="0 0 32 32"><g filter="url(#htt-ink)" fill="none" stroke="var(--htt-muc,#2b2b2b)" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 7 L6 13 L12 19 M6 13 H20 Q27 13 27 20 Q27 27 20 27 H11"/></g><circle cx="6" cy="13" r="1.5" fill="var(--htt-son,#a8322a)"/></symbol><symbol id="htt-i-x_lock" viewBox="0 0 32 32"><g filter="url(#htt-ink)" fill="none" stroke="var(--htt-muc,#2b2b2b)" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><rect x="7" y="14" width="18" height="13" rx="2"/><path d="M11 14 V10 Q11 5 16 5 Q21 5 21 10 V14"/></g><circle cx="16" cy="20" r="2" fill="var(--htt-son,#a8322a)"/></symbol><symbol id="htt-i-x_hour" viewBox="0 0 32 32"><g filter="url(#htt-ink)" fill="none" stroke="var(--htt-muc,#2b2b2b)" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M8 4 H24 M8 28 H24 M10 4 Q10 12 16 16 Q22 12 22 4 M10 28 Q10 20 16 16 Q22 20 22 28"/></g><path d="M13 25 Q16 21 19 25Z" fill="var(--htt-son,#a8322a)"/></symbol><symbol id="htt-i-x_cal" viewBox="0 0 32 32"><g filter="url(#htt-ink)" fill="none" stroke="var(--htt-muc,#2b2b2b)" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><rect x="5" y="7" width="22" height="20" rx="1"/><path d="M5 13 H27 M11 4 V9 M21 4 V9"/></g><rect x="17" y="18" width="5" height="5" fill="var(--htt-son,#a8322a)"/></symbol><symbol id="htt-i-x_leaf" viewBox="0 0 32 32"><g filter="url(#htt-ink)" fill="none" stroke="var(--htt-muc,#2b2b2b)" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M6 26 Q6 8 26 6 Q26 24 8 26 M6 26 L18 14"/></g><circle cx="18" cy="14" r="1.5" fill="var(--htt-son,#a8322a)"/></symbol><symbol id="htt-i-x_eye" viewBox="0 0 32 32"><g filter="url(#htt-ink)" fill="none" stroke="var(--htt-muc,#2b2b2b)" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 16 Q16 5 28 16 Q16 27 4 16Z"/><circle cx="16" cy="16" r="4"/></g><circle cx="16" cy="16" r="1.6" fill="var(--htt-son,#a8322a)"/></symbol><symbol id="htt-i-x_bag" viewBox="0 0 32 32"><g filter="url(#htt-ink)" fill="none" stroke="var(--htt-muc,#2b2b2b)" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M8 12 H24 L26 28 H6Z M12 12 Q12 5 16 5 Q20 5 20 12"/></g><circle cx="16" cy="19" r="1.6" fill="var(--htt-son,#a8322a)"/></symbol><symbol id="htt-i-x_phone" viewBox="0 0 32 32"><g filter="url(#htt-ink)" fill="none" stroke="var(--htt-muc,#2b2b2b)" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><rect x="9" y="3" width="14" height="26" rx="2.5"/><path d="M14 25 H18"/></g><circle cx="16" cy="7" r="1" fill="var(--htt-son,#a8322a)"/></symbol><symbol id="htt-i-x_pc" viewBox="0 0 32 32"><g filter="url(#htt-ink)" fill="none" stroke="var(--htt-muc,#2b2b2b)" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><rect x="4" y="6" width="24" height="15" rx="1"/><path d="M12 26 H20 M16 21 V26"/></g><circle cx="16" cy="13.5" r="1.5" fill="var(--htt-son,#a8322a)"/></symbol><symbol id="htt-i-x_globe" viewBox="0 0 32 32"><g filter="url(#htt-ink)" fill="none" stroke="var(--htt-muc,#2b2b2b)" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><circle cx="16" cy="16" r="11"/><path d="M5 16 H27 M16 5 Q9 16 16 27 Q23 16 16 5"/></g><circle cx="16" cy="16" r="1.5" fill="var(--htt-son,#a8322a)"/></symbol>'
    + '</defs></svg>';
  const ensureInk = () => { if (document.getElementById('htt-ink') || !document.body) return; const d = document.createElement('div'); d.style.cssText = 'position:absolute;width:0;height:0;overflow:hidden'; d.innerHTML = INK; document.body.append(d); };
  const INK_MAU = { mau: ['#2b2b2b', '#a8322a'], muc: ['#2b2b2b', '#2b2b2b'], son: ['#7a1f1a', '#c0392b'] };
  const inkIcon = (id, size) => { const s = document.createElementNS('http://www.w3.org/2000/svg', 'svg'); s.setAttribute('width', size); s.setAttribute('height', size); s.setAttribute('aria-hidden', 'true');
    const u = document.createElementNS('http://www.w3.org/2000/svg', 'use'); u.setAttribute('href', '#htt-i-' + id); s.append(u); return s; };
  // Chữ Hán trong con dấu, như chế độ Biểu tượng "Chữ Hán" của game
  const HAN = { tl: '修', td: '動', tim: '尋', th: '塵', them: '雜' };
  // Cấu hình hiển thị của game nằm trong meta.settings (khóa "tu-tien.icons": { map, ui })
  const gameIconMode = () => safe(() => { const o = TT.state().meta?.settings?.['tu-tien.icons'] ?? JSON.parse(localStorage.getItem('tu-tien.icons') || '{}'); return o && o.ui === 'han' ? 'han' : 'an'; }, 'an');
  const hanIcon = (ch, size) => { const s = el('span', 'display:inline-grid;place-items:center;width:' + size + 'px;height:' + size + 'px;box-sizing:border-box;border:1.6px solid var(--htt-son,#a8322a);border-radius:3px;color:var(--htt-son,#a8322a);'
      + 'font:700 ' + Math.round(size * 0.64) + 'px/1 "Noto Serif TC","Noto Serif SC","Noto Serif JP","Noto Serif",serif;background:rgba(168,50,42,.06)'); s.textContent = ch; s.setAttribute('aria-hidden', 'true'); return s; };
  const iconMode = () => (CFG.bieuTuong === 'theo' ? (gameIconMode() === 'han' ? 'han' : 'tm') : CFG.bieuTuong);
  const groupIcon = (g, size) => { const m = iconMode(); if (m === 'han' && HAN[g.k]) return hanIcon(HAN[g.k], size); if (m === 'game' && GI[g.gi]) return gicon(g.gi, '•', size); return inkIcon(g.ic, size); };
  const gameCoChu = () => { const v = parseFloat(safe(() => getComputedStyle(document.documentElement).getPropertyValue('--co-chu'), '')); return v > 0 && v < 3 ? v : 1; };
  // giao diện: áp lên mọi khung mod
  const applyLook = (root) => { if (!root) return; const m = INK_MAU[CFG.mauIcon] || INK_MAU.mau; root.style.setProperty('--htt-muc', m[0]); root.style.setProperty('--htt-son', m[1]);
    root.style.setProperty('--co-chu', String(Math.round(gameCoChu() * (Number(CFG.coChu) || 1) * 1000) / 1000)); root.classList.toggle('htt-thoang', CFG.matDo === 'thoang');
    const rw = (WIN && WIN.el ? WIN.el.offsetWidth : 0) || Math.min(window.innerWidth, SIZE[CFG.size] || 430); const kieu = CFG.kieuMay && CFG.kieuMay !== 'tu' ? CFG.kieuMay : (rw / (gameCoChu() * (Number(CFG.coChu) || 1)) < 330 ? 'hep' : '');
    root.classList.toggle('htt-hep', kieu === 'hep'); root.classList.toggle('htt-pc2', rw >= 560 && thietBi() === 'pc'); root.classList.toggle('htt-nhe', cheDoNhe()); };
  // 4.2: chế độ nhẹ — tự bật trên máy cảm ứng ít nhân / ít RAM (vd iPhone XS), hoặc chỉnh tay ở Cài đặt → Giao diện
  const mayYeu = () => { const nhan = navigator.hardwareConcurrency || 4; const ram = navigator.deviceMemory || 4; const cham = matchMedia && matchMedia('(pointer:coarse)').matches; return (cham && (nhan <= 6 || ram <= 3)) || nhan <= 2; };
  const cheDoNhe = () => CFG.nhe === 'bat' || (CFG.nhe !== 'tat' && mayYeu());

/*@HET bieu_tuong*/
/*@KHOI keo_xep v1*/
  // ── Ấn giữ (mặc định 3 giây) rồi kéo để tự xếp thứ tự nhóm / mục. Thả tay là lưu. ──
  const ordered = (arr, key) => { const o = (CFG.thuTu || {})[key]; if (!Array.isArray(o)) return arr; const ix = (k) => { const i = o.indexOf(k); return i < 0 ? 999 : i; }; return [...arr].sort((p, q) => ix(p.k) - ix(q.k)); };
  const sortable = (box, key) => { let t = null; let st = null; let block = 0;
    const kids = () => [...box.children].filter((c) => c.dataset && c.dataset.k);
    const stop = (save) => { clearTimeout(t); t = null; if (!st) return; const was = st.on; const e0 = st.el; st = null;
      if (!was) return; e0.style.opacity = ''; e0.style.outline = ''; block = Date.now();
      if (save) { CFG.thuTu = CFG.thuTu || {}; CFG.thuTu[box._key ? box._key() : key] = kids().map((c) => c.dataset.k); saveCfg(); act('xếp lại ' + key); toast('Đã lưu thứ tự mới.'); } };
    box.addEventListener('pointerdown', (e) => { const sec = Number(CFG.giuKeo ?? 3); if (!sec) return; const e0 = e.target.closest && e.target.closest('[data-k]'); if (!e0 || e0.parentElement !== box) return;
      st = { el: e0, x: e.clientX, y: e.clientY, id: e.pointerId, on: false };
      t = setTimeout(() => { if (!st) return; st.on = true; e0.style.opacity = '.7'; e0.style.outline = '2px dashed var(--chu-do,#7a1f1a)'; safe(() => navigator.vibrate && navigator.vibrate(30)); safe(() => e0.setPointerCapture(st.id)); toast('Kéo sang chỗ mới rồi thả tay để lưu.'); }, sec * 1000); });
    box.addEventListener('pointermove', (e) => { if (!st) return;
      if (!st.on) { if (Math.hypot(e.clientX - st.x, e.clientY - st.y) > 8) { clearTimeout(t); st = null; } return; }
      e.preventDefault(); const ov = document.elementFromPoint(e.clientX, e.clientY); const over = ov && ov.closest && ov.closest('[data-k]'); if (!over || over === st.el || over.parentElement !== box) return;
      const r = over.getBoundingClientRect(); const bb = box.getBoundingClientRect(); const col = bb.height > bb.width * 1.5;
      const after = col ? e.clientY > r.top + r.height / 2 : e.clientX > r.left + r.width / 2; box.insertBefore(st.el, after ? over.nextSibling : over); });
    box.addEventListener('touchmove', (e) => { if (st && st.on) e.preventDefault(); }, { passive: false });
    box.addEventListener('contextmenu', (e) => { if (st) e.preventDefault(); });
    box.addEventListener('pointerup', () => stop(true)); box.addEventListener('pointercancel', () => stop(false));
    box.addEventListener('click', (e) => { if (Date.now() - block < 450) { e.stopPropagation(); e.preventDefault(); } }, true); };

  const EMO = { '🎯': 'i_mt', '🔮': 'x_dd', '👁': 'x_eye', '💎': 'x_gem', '🧱': 'x_wall', '🩹': 'x_band', '🌀': 'x_swirl', '🪷': 'x_lotus', '🏯': 'i_tm', '💞': 'x_heart', '🗡': 'i_san', '⚔': 'i_san',
    '⚙': 'i_gt', '🎲': 'i_rr', '📜': 'i_nk', '🐾': 'i_nl', '🏪': 'x_shop', '🔨': 'x_ham', '📍': 'x_pin', '🔍': 'i_tra', '🔎': 'i_tra', '📖': 'i_cn', '⚠': 'x_warn', '✨': 'i_db', '🎁': 'x_gift', '📤': 'x_out',
    '📈': 'x_up', '⚖': 'x_scale', '📋': 'x_list', '🏠': 'i_dp', '🕊': 'x_bird', '💀': 'x_skull', '🏃': 'x_run', '↩': 'x_back', '🔒': 'x_lock', '🔓': 'x_lock', '⏳': 'x_hour', '🗓': 'x_cal', '🌿': 'x_leaf',
    '👤': 'i_nv', '📱': 'x_phone', '📟': 'x_phone', '💻': 'x_pc', '🌐': 'x_globe', '💾': 'x_out', '📄': 'x_list', '🙏': 'i_uh', '🎒': 'x_bag', '📦': 'x_out', '🌸': 'x_lotus', '🗺': 'i_qd', '➤': 'x_run', '🌀': 'x_globe', '💎': 'x_gem', '📜': 'x_list', '🚪': 'x_out', '✳': 'x_eye', '🌬': 'x_leaf', '🌊': 'x_globe', '🌿': 'x_leaf', '🏪': 'x_shop', '↺': 'x_back' };
  const EDOT = { '🟢': '#3d8a4a', '🟡': '#c9a032', '🔴': '#c4472c', '🟣': '#6a1b7a', '⚪': '#cfc4aa' };
  const EMO_RE = new RegExp('(' + [...Object.keys(EMO), ...Object.keys(EDOT)].map((x) => x.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')).join('|') + ')\ufe0f?', 'gu');
  const inkify = (root) => { if (!root) return; const host = root.nodeType === 3 ? root.parentNode : root; if (!host || !host.ownerDocument) return;
    const w = document.createTreeWalker(host, NodeFilter.SHOW_TEXT); const todo = []; let n;
    while ((n = w.nextNode())) { const p = n.parentNode; if (!p || /^(OPTION|SELECT|TEXTAREA|SCRIPT|STYLE)$/.test(p.nodeName) || (p.closest && p.closest('.htt-noink'))) continue; EMO_RE.lastIndex = 0; if (EMO_RE.test(n.data)) todo.push(n); }
    for (const t of todo) { const f = document.createDocumentFragment(); let last = 0; const d = t.data; EMO_RE.lastIndex = 0; let m;
      while ((m = EMO_RE.exec(d))) { if (m.index > last) f.append(d.slice(last, m.index)); const k = m[1];
        if (EDOT[k]) { const s2 = document.createElement('span'); s2.className = 'htt-dot'; s2.style.background = EDOT[k]; f.append(s2); }
        else { const s2 = document.createElementNS('http://www.w3.org/2000/svg', 'svg'); s2.setAttribute('viewBox', '0 0 32 32'); s2.setAttribute('class', 'htt-ii'); s2.setAttribute('aria-hidden', 'true');
          const u = document.createElementNS('http://www.w3.org/2000/svg', 'use'); u.setAttribute('href', '#htt-i-' + EMO[k]); s2.append(u); f.append(s2); }
        last = m.index + m[0].length; }
      if (last < d.length) f.append(d.slice(last)); t.replaceWith(f); } };
  const inkWatch = (root) => { inkify(root); if (!window.MutationObserver) return; const q = new Set(); let raf = 0;
    const go = () => { raf = 0; const ds = [...q].filter((x) => x.isConnected); q.clear(); const set = new Set(ds); for (const x of ds) { let p = x.parentNode, trung = false; while (p && p !== root) { if (set.has(p)) { trung = true; break; } p = p.parentNode; } if (!trung) safe(() => inkify(x)); } };
    new MutationObserver((ms) => { for (const m of ms) for (const x of m.addedNodes) if (x.nodeType === 1 ? !(x.getAttribute && x.getAttribute('class') === 'htt-ii') : x.nodeType === 3) q.add(x); if (q.size && !raf) raf = requestAnimationFrame(go); }).observe(root, { childList: true, subtree: true }); };

  let DATA_VER = 0;   // tăng mỗi khi game đổi dữ liệu: bộ nhớ đệm từng mục tự hết hạn
  function render(host, footer) {
    ensureCss(); ensureInk();
    const root = el('div', 'padding:0 6px 8px;display:grid;grid-template-columns:minmax(0,1fr);gap:6px;width:100%;max-width:100%;min-width:0;box-sizing:border-box;overflow-x:clip;font-family:inherit;'
      + 'touch-action:pan-y;overscroll-behavior:contain;-webkit-text-size-adjust:100%;text-size-adjust:100%;-webkit-tap-highlight-color:transparent');
    root.addEventListener('gesturestart', (e) => e.preventDefault());
    root.addEventListener('dblclick', (e) => e.preventDefault());
    root.addEventListener('touchmove', (e) => { if (e.touches && e.touches.length > 1) e.preventDefault(); e.stopPropagation(); }, { passive: false });
    root.addEventListener('wheel', (e) => { e.stopPropagation(); if (e.ctrlKey) { e.preventDefault(); return; }
      const sb = scrollBox(root) || (root.parentElement && root.parentElement.scrollHeight > root.parentElement.clientHeight ? root.parentElement : null); if (!sb) return;
      const max = sb.scrollHeight - sb.clientHeight; if (max <= 0) return; e.preventDefault(); sb.scrollTop = Math.max(0, Math.min(max, sb.scrollTop + (e.deltaMode === 1 ? e.deltaY * 32 : e.deltaMode === 2 ? e.deltaY * sb.clientHeight : e.deltaY))); hideTip(); }, { passive: false });
    root.className = 'htt-root'; host.append(root); bindTips(root); applyLook(root); safe(() => inkWatch(root));
    for (const ev of ['pointerdown', 'wheel', 'touchstart', 'keydown']) root.addEventListener(ev, touched, { passive: true });
    const pin = el('div', 'position:sticky;top:0;z-index:5;margin:0 -6px;padding:6px 8px 0;background:var(--giay,#f0e9d6);border-bottom:1px solid var(--vien-hud,rgba(43,43,43,.25))');
    const itemsBar = el('div', 'display:flex;flex-wrap:wrap;gap:0;-webkit-user-select:none;user-select:none;-webkit-touch-callout:none;border-bottom:1px solid var(--vien-hud,#cbbd9f)'); pin.append(itemsBar);
    const area = el('div', 'display:grid;grid-template-columns:minmax(0,1fr);gap:6px;min-width:0');
    // thanh nhóm: trong cửa sổ nổi nằm ở chân khung; trong bảng của game thì ghim đáy
    const nav = el('nav', 'display:grid;gap:2px;padding:4px 4px calc(5px + env(safe-area-inset-bottom,0px));background:var(--nen-hud,#efe6d2);border-top:1px solid var(--vien-muc,rgba(43,43,43,.55))');
    nav.className = 'htt-nav'; nav.setAttribute('aria-label', 'Nhóm chức năng');
    if (!footer) { nav.style.position = 'sticky'; nav.style.bottom = '0'; nav.style.margin = '0 -6px -8px'; nav.style.zIndex = '5'; }
    applyLook(nav);
    const navBtns = {}; const cache = new Map();
    let SB0 = null;   // 4.2: nhớ khung cuộn, khỏi dò lại (dò lại bắt trình duyệt tính bố cục mỗi lần chạm)
    const sbox = () => { if (SB0 && SB0.isConnected && SB0.contains(root)) return SB0; const x = scrollBox(root) || (root.parentElement && /auto|scroll/.test(getComputedStyle(root.parentElement).overflowY) ? root.parentElement : null); if (x) SB0 = x; return x; };
    const curItemKey = () => { const g = GROUPS.find((x) => x.k === CFG.nhom) || GROUPS[0]; const ik = CFG.sub['g_' + g.k]; return g.k + '/' + (g.items.some((i) => i.k === ik) ? ik : g.items[0].k); };
    const saveScroll = () => { const sb = sbox(); if (sb) { CFG.cuon[curItemKey()] = Math.round(sb.scrollTop); saveCfg(); } };
    root._save = saveScroll;
    const buildItem = (it, box, again) => {
      let ctx = ctxNow();
      if (!ctx && it.k === 'rr') ctx = safe(() => ({ content: TT.game.env.content, run: null }), null);   // màn đầu: vẫn roll được
      const parts = it.parts || [[it.v, it.secs, it.sec, it.chips, it.whole]];
      if (!ctx && !['gt', 'gd', 'uh', 'mat'].includes(it.v)) { box.append(card(null, 'Hãy vào kiếp chơi rồi mở lại. Mod tự nhận kiếp mới, file save vừa nạp hay trang vừa tải lại.')); return; }
      if (it.k === 'nv' && ctx && ctx.run) safe(() => box.append(nvDau(ctx))); if (it.k === 'nv' && ctx && ctx.run) safe(() => box.append(buildCard(ctx)));  /* 4.5 */   // 4.2: đầu mục Nhân vật có ảnh
      for (const [v, secs, sec, chips, whole] of parts) {
        const miss = missing(v); if (miss.length) { DISABLED[it.k] = DISABLED[it.k] || 'Bản game này thiếu: ' + miss.join(', ') + ' (game đổi sau khi cập nhật).'; box.append(card('🔒 Phần này tạm tắt', 'Bản game này thiếu: ' + miss.join(', ') + '. Có thể game vừa cập nhật nên mod chưa khớp; các phần khác vẫn dùng được. Chờ bản mod mới.', 'vang')); continue; }
        const tmp = el('div'); const caps = []; CAP = whole ? null : caps;
        try { VIEWS[v](tmp, ctx, again); } catch (e) { note(e); ERRN[it.k] = (ERRN[it.k] || 0) + 1;
          if (ERRN[it.k] >= 3) { DISABLED[it.k] = 'Phần này lỗi nhiều lần (' + String(e.message || e).slice(0, 120) + '), có thể do game vừa cập nhật nên mod chưa khớp. Mod tạm tắt riêng phần này.'; }
          if (!LOI_BAO) { LOI_BAO = true; notify('mod', 'loi|' + it.k, 'Mod gặp lỗi ở phần ' + it.ten, 'Các phần khác vẫn chạy. Báo lỗi: Thêm → Cài đặt → 🐞 Gửi Discord (mod chép sẵn, bạn chỉ việc dán).', { open: ['them', 'gt'] }); }
          tmp.append(card('Lỗi khi mở phần này', String(e.message || e) + '. Các phần khác vẫn dùng được. Báo lỗi: Thêm → Cài đặt → 🐞 Gửi Discord.', 'do')); }
        CAP = null;
        const mains = [...tmp.children].filter((x) => x.dataset.htt !== 'ph');
        if (whole || (!sec && !secs && !chips)) { box.append(...mains); continue; }
        if (sec === '_main') box.append(...mains);
        if (secs) { const got = secs.map((k) => caps.find((c) => c.key === k)).filter(Boolean);
          if (got.length === 1 && !sec) { const it1 = got[0]; if (it1.sub) box.append(el('div', S.sub, it1.sub)); try { it1.build(box); } catch (e) { note(e); } }
          else got.forEach((c, i) => box.append(section(c.key, String(c.title), c.build, it.open || (i === 0 && !sec), c.sub))); }
        if (chips) { const list = chips === '*' ? caps : chips.map((k) => caps.find((c) => c.key === k)).filter(Boolean);
          if (list.length) { const row2 = el('div', 'display:flex;flex-wrap:wrap;gap:4px'); const body = el('div', 'display:grid;grid-template-columns:minmax(0,1fr);gap:6px;min-width:0');
            let cur = CFG.sub['c_' + it.k]; if (!list.some((c) => c.key === cur)) cur = list[0].key;
            const pick = (k2) => { cur = k2; CFG.sub['c_' + it.k] = k2; saveCfg(); for (const c of row2.children) { const on = c.dataset.k === k2; c.className = on ? 'nut-chinh' : 'nut-phu'; c.style.fontWeight = on ? '700' : '400'; c.style.color = on ? 'var(--chu-do,#7a1f1a)' : ''; c.style.background = on ? 'rgba(122,31,26,.1)' : ''; c.style.borderColor = on ? 'var(--chu-do,#7a1f1a)' : ''; }
              body.replaceChildren(); const c = list.find((x) => x.key === k2); if (c) { try { c.build(body); } catch (e) { note(e); } } };
            for (const c of list) { const b = btn(String(c.title).replace(/^[^\p{L}\d(]+/u, ''), () => { act('chọn ' + c.key); pick(c.key); }, 'nut-phu'); b.dataset.k = c.key; b.style.padding = '4px 9px'; b.style.borderRadius = '14px'; b.style.fontSize = '12.5px'; row2.append(b); }
            box.append(row2, body); pick(cur); } }
      }
      if (!box.children.length) box.append(el('div', S.sub + ';padding:8px 2px', it.empty || 'Chưa có gì ở đây.'));
    };
    const DUNG = { n: 0 };
    const showItem = (g, it, keep) => {
      const sb = sbox(); const top = sb ? sb.scrollTop : 0; const key = g.k + '/' + it.k;
      if (!keep) hideTip();
      CFG.nhom = g.k; CFG.sub['g_' + g.k] = it.k; saveCfg();
      for (const c of itemsBar.children) { const on = c.dataset.k === it.k; c.style.color = on ? 'var(--chu-do,#7a1f1a)' : 'var(--muc,#2b2b2b)'; c.style.borderBottomColor = on ? 'var(--chu-do,#7a1f1a)' : 'transparent'; c.style.background = on ? 'rgba(122,31,26,.07)' : 'transparent'; }
      let entry = cache.get(key);
      // 4.2: chạm là đổi ngay — có bản cũ thì hiện liền, dựng mới sau 1 khung hình; chưa có thì hiện khung chờ rồi dựng
      if (!keep && (!entry || entry.ver !== DATA_VER)) {
        area.replaceChildren(entry ? entry.box : el('div', 'padding:18px 4px;color:var(--muc);opacity:.6;' + F(13), '…'));
        if (sb) sb.scrollTop = CFG.cuon[key] || 0;
        const hen = ++DUNG.n; requestAnimationFrame(() => setTimeout(() => { if (hen !== DUNG.n || CFG.nhom !== g.k || CFG.sub['g_' + g.k] !== it.k) return; showItem(g, it, true); }, 0));
        if (it.k !== 'hop') notiSeenAt(g.k, it.k); return; }
      if (!entry || entry.ver !== DATA_VER || keep) {
        const box = el('div', 'display:grid;grid-template-columns:minmax(0,1fr);gap:6px;min-width:0');
        // dữ liệu nền xong muộn (kệ hàng, đấu giá…) mà đạo hữu đã sang mục khác: chỉ đánh dấu cũ, không giật màn hình về mục cũ
        const again = () => { if (CFG.nhom !== g.k || CFG.sub['g_' + g.k] !== it.k) { cache.delete(key); return; } showItem(g, it, true); };
        if (!WIN.el || !WIN.el.contains(area)) box.append(hdr(it.ten, it.help || it.v || '', () => { CTX_RUN = null; DATA_VER++; act('làm mới ' + key); cdChay('kiem', runChecks); showItem(g, it, true); toast('Đã đồng bộ với game.'); }));
        else if (HELP[it.help || it.v]) { const hb = helpBtn(HELP[it.help || it.v]); hb.style.cssText += ';position:absolute;right:2px;top:-2px'; const hw = el('div', 'position:relative;height:0'); hw.append(hb); box.append(hw); }
        if (DISABLED[it.k]) { box.append(card('🔒 Tạm tắt: ' + it.ten, DISABLED[it.k] + '\nCác phần khác của mod vẫn dùng bình thường. Báo lỗi: Thêm → Cài đặt → 🐞 Gửi Discord.', 'vang')); entry = { box, ver: DATA_VER }; cache.set(key, entry); area.replaceChildren(box); return; }
        if (g.k === 'tim' && it.k === 'tk') safe(() => box.append(timChung(ctxNow(), root)));
        const t0 = performance.now(); buildItem(it, box, again); const ms = performance.now() - t0; if (ms > 250) act('mục ' + key + ' dựng ' + Math.round(ms) + 'ms');
        entry = { box, ver: DATA_VER }; cache.set(key, entry);
      }
      area.replaceChildren(entry.box);
      if (sb) sb.scrollTop = keep ? top : (CFG.cuon[key] || 0);
      if (it.k !== 'hop') notiSeenAt(g.k, it.k);
    };
    const showGroup = (gk, fromUser) => {
      if (fromUser) saveScroll();
      const g = GROUPS.find((x) => x.k === gk) || GROUPS[0]; CFG.nhom = g.k; if (fromUser) act('nhóm ' + g.k);
      for (const k of Object.keys(navBtns)) { const on = k === g.k; const b = navBtns[k]; b.setAttribute('aria-current', on ? 'page' : 'false'); b.style.background = on ? 'rgba(122,31,26,.09)' : 'transparent'; b.style.color = on ? 'var(--chu-do,#7a1f1a)' : 'var(--muc,#2b2b2b)'; b.style.fontWeight = on ? '700' : '400'; b.style.boxShadow = on ? 'inset 0 2.5px 0 var(--chu-do,#7a1f1a)' : 'none'; }
      itemsBar.replaceChildren();
      const cx0 = ctxNow(); const vis = g.items.filter((it) => itemShown(it, cx0));
      for (const it of ordered(vis, 'i_' + g.k)) { const c = el('button', 'flex:1 0 auto;min-width:56px;display:grid;justify-items:center;gap:1px;padding:5px 3px 4px;border:0;border-bottom:3px solid transparent;border-radius:4px 4px 0 0;background:none;cursor:pointer;touch-action:manipulation;font-weight:700;line-height:1.15;font-size:min(calc(11.5px * var(--co-chu,1)),12.5px)' + (DISABLED[it.k] ? ';opacity:.45' : ''));
        c.append(inkIcon(it.ic || 'i_mt', 23), el('span', 'white-space:nowrap', (DISABLED[it.k] ? '🔒' : '') + it.ten));
        c.style.position = 'relative'; const cd = el('span', 'position:absolute;top:3px;right:calc(50% - 17px);width:8px;height:8px;border-radius:50%;background:#c0221a;border:1.5px solid var(--giay,#f0e9d6);display:none'); c.append(cd); c._dot = cd;
        c.type = 'button'; c.dataset.k = it.k; c.setAttribute('aria-label', it.ten); c.onclick = () => { if (CFG.sub['g_' + g.k] !== it.k) saveScroll(); act('mục ' + it.k); showItem(g, it); }; itemsBar.append(c); }
      itemDots();
      const ik = CFG.sub['g_' + g.k]; showItem(g, vis.find((i) => i.k === ik) || vis[0] || g.items[0]);
    };
    const side = CFG.boCuc === 'trai' && !!footer;
    nav.style.gridTemplateColumns = side ? '1fr' : 'repeat(' + GROUPS.length + ',minmax(0,1fr))';
    sortable(itemsBar, 'i_tmp'); itemsBar._key = () => 'i_' + CFG.nhom;
    for (const g of ordered(GROUPS, 'nhom')) { const b = el('button', 'position:relative;display:grid;justify-items:center;align-content:center;gap:1px;min-height:50px;padding:3px 0;border:0;border-radius:6px;background:transparent;cursor:pointer;touch-action:manipulation;color:var(--muc,#2b2b2b);min-width:0;font-size:min(calc(12px * var(--co-chu,1)),13px)');
      const nl = el('span', 'white-space:nowrap;line-height:1.1;overflow:hidden;max-width:100%', g.ten); nl.className = 'htt-nl'; b.append(groupIcon(g, 26), nl); b.type = 'button'; b.setAttribute('aria-label', g.ten);
      const dot = el('span', 'position:absolute;top:4px;right:calc(50% - 20px);width:8px;height:8px;border-radius:50%;display:none;border:1.5px solid var(--giay,#f0e9d6)'); b.append(dot); b._dot = dot;
      b.dataset.k = g.k; b.onclick = () => showGroup(g.k, true); navBtns[g.k] = b; nav.append(b); }
    sortable(nav, 'nhom'); nav.style.webkitTouchCallout = 'none';
    const itemDots = () => safe(() => { const tg = notiTargets(); for (const c of itemsBar.children) if (c._dot) c._dot.style.display = tg.has(CFG.nhom + '/' + c.dataset.k) ? 'block' : 'none'; });
    const badges = () => safe(() => { const ctx = ctxNow(); if (!ctx) return; const tg = notiTargets();
      const set = (k, c) => { const d = navBtns[k]?._dot; if (d) { d.style.display = c ? 'block' : 'none'; if (c) d.style.background = c; } };
      for (const g of GROUPS) set(g.k, tg.has(g.k) ? '#c0221a' : null);
      if (!tg.has('tl')) set('tl', buildShield(ctx).some((x) => x.muc === 'do' || x.muc === 'tim') ? MUC.do : null); if (!tg.has('td')) set('td', AUTO.on ? MUC.xanh : null); itemDots(); });
    root._dots = badges;
    root.append(pin, area); if (footer) footer.replaceChildren(nav); else root.append(nav);
    showGroup(CFG.nhom); badges();
    if (CFG.bieuTuong === 'game' && !Object.keys(GI).length) loadGameIcons(() => { for (const g of GROUPS) { const b = navBtns[g.k]; if (b) b.firstChild.replaceWith(groupIcon(g, 26)); } });
    LIVE.add({ root, redraw: () => { const g = GROUPS.find((x) => x.k === CFG.nhom) || GROUPS[0]; const ik = CFG.sub['g_' + g.k]; showItem(g, g.items.find((i) => i.k === ik) || g.items[0], true); badges(); }, open: (gk, ik) => { if (ik) CFG.sub['g_' + gk] = ik; showGroup(gk, true); } });
  }

  // Mục tiêu bậc tiếp theo: điều kiện tính bằng đúng hàm game (tuViCan, chuanBiBeQuan, retreatYears, chuanBiDotPha). Điều kiện đã đủ thu thành 1 dòng ✓.
  const SEV = { tim: 0, do: 1, vang: 2, lam: 3, xanh: 4 };
  function nextStep(ctx, dp, next, maxTho) {
    const run = ctx.run; const nv = run.nhanVat; const R = C('kernel/realms'); const tmax = R.TIEU_MAX ?? 3; const out = [];
    const box = (t, x, muc, act2) => { const w = el('div', null); w.className = 'htt-next'; if (muc) w.style.borderColor = MUC[muc]; const tx = el('div', 'flex:1;min-width:0;display:grid;gap:1px');
      tx.append(el('div', F(13.5), ''), el('div', S.sub, x || '')); tx.firstChild.append(el('b', null, '➤ Việc nên làm tiếp: '), document.createTextNode(t)); w.append(tx); if (act2) w.append(act2); return w; };
    const con = maxTho ? maxTho - nv.tuoi : null;
    if (CFG.tb.thuong !== false && Number(nv.thuongThe) > 0) out.push(box('Chữa thương trước', 'Đang bị thương (mức ' + nv.thuongThe + '): bế quan dưỡng thương hoặc dùng đan trị thương. Đánh hay đột phá lúc bị thương rất dễ mất mạng.', 'vang'));
    else if (CFG.tb.tho !== false && con !== null && con < maxTho * 0.1) out.push(box('Kéo dài thọ nguyên', 'Thọ chỉ còn ' + yrs(con) + ': đột phá lên cảnh giới mới (được cộng thọ) hoặc tìm đan tăng thọ.', 'do'));
    else { const hen = CFG.tb.hen !== false ? safe(() => buildHen(ctx).filter((e) => (e.biet || CFG.heLo) && e.hen - run.nam <= 1 && e.hen >= run.nam), []) : [];
      if (hen.length) { const e = hen.sort((p, q) => p.hen - q.hen)[0]; out.push(box('Tới hẹn: ' + e.ten, (e.slot ? placeName(ctx, e.slot) + ' · ' : '') + 'còn ' + yrs(e.hen - run.nam), 'xanh', goBtn(ctx, e.slot))); }
      else if (Number(nv.binhCanh) > 0) out.push(box('Phá bình cảnh', 'Đang kẹt bình cảnh nên tu vi không lên. Dùng đan phá bình cảnh của cảnh giới này khi bế quan (xem dòng Bình cảnh bên dưới), hoặc chờ cơ duyên.', 'vang'));
      else { const need = safe(() => R.tuViCan(nv.canhGioi, nv.tieuCanhGioi), null);
        if (need && nv.tuVi >= need && nv.tieuCanhGioi >= tmax && dp && typeof dp.tiLe === 'number') { out.push(box('Đột phá lên ' + (next?.ten || 'cảnh giới mới'), 'Tỉ lệ hiện tại ' + Math.round(dp.tiLe * 100) + '% (chưa tính đan). Xem Dự đoán đột phá bên dưới trước khi xung kích.', dp.tiLe < 0.3 ? 'do' : null)); const nsl = nhacSaoLuu('dp', 'Tỉ lệ ' + Math.round(dp.tiLe * 100) + '% · sao lưu trước cho chắc nhé', dp.tiLe < 0.6); if (nsl) out.push(nsl); }
        else if (need && nv.tuVi < need) { const dps = Object.entries(run.noiChon || {}).filter(([, v]) => v && v.chuNhan === 'nguoi_choi' && v.dongPhu).map(([sl]) => sl);
          out.push(box('Tích tu vi', 'Còn thiếu ' + num(Math.max(0, need - nv.tuVi)) + ' tu vi để lên ' + (nv.tieuCanhGioi >= tmax ? 'đột phá' : realmName(nv.canhGioi, nv.tieuCanhGioi + 1)) + ': bế quan' + (dps.length ? ' ở động phủ' : '') + ' hoặc dùng đan tu luyện.', null, dps.length ? goBtn(ctx, dps[0]) : null)); } } }
    if (CFG.tb.tho !== false && con !== null && con < maxTho * 0.1 && !(out[0] && /thọ/.test(out[0].textContent))) out.push(line('⏳ Thọ còn ' + yrs(con) + ' (dưới 10%) · gợi ý: đột phá hoặc tìm đan tăng thọ.', null, MUC.do));
    return out; }
  function goalBlock(a, ctx, dp, next, maxTho) {
    const nv = ctx.run.nhanVat; safe(() => a.append(...nextStep(ctx, dp, next, maxTho))); const R = C('kernel/realms'); const tmax = R.TIEU_MAX ?? 3;
    const major = nv.tieuCanhGioi >= tmax; const target = major ? (next?.ten || 'đại cảnh giới mới') : realmName(nv.canhGioi, nv.tieuCanhGioi + 1);
    // 4.3: tên đích theo bước kế thật (Phàm Nhân không có tiểu cảnh → ghi Luyện Khí); đỉnh nhân giới thì ghi riêng
    const cgMax = R.CANH_GIOI_MAX ?? 5; const dinh = nv.canhGioi >= cgMax && major;
    const dich = (() => { if (dinh) return null; const t = String(target); if (!major && t === realmName(nv.canhGioi, nv.tieuCanhGioi)) return realmName(nv.canhGioi + 1, 0).replace(/ Sơ kỳ$/, ''); return t; })();
    const need = safe(() => R.tuViCan(nv.canhGioi, nv.tieuCanhGioi), null); const con = maxTho ? maxTho - nv.tuoi : null;
    const G = []; const add = (ok, muc, t, x, tip) => G.push({ ok, muc: ok ? 'xanh' : muc, t, x, tip });
    let yN = 0;
    if (need) {
      const ok = nv.tuVi >= need; let x = num(nv.tuVi) + ' / ' + num(need) + ' (' + Math.min(100, Math.floor((nv.tuVi / need) * 100)) + '%).';
      if (!ok) { const be = C('progress/be_quan'); const prep = safe(() => be.chuanBiBeQuan(ctx, {}), null);
        const y = prep ? safe(() => be.retreatYears(ctx, prep, { nextMinorRealm: true, dan: [], danSo: {} })   /* 4.3.1: game cần dan[], thiếu thì lỗi 'reduce' */, null) : null;
        if (typeof y === 'number' && y > 0) { yN = y; x += ' Bế quan ngay tại đây: khoảng ' + (y >= (prep.namToiDa || 1e9) ? 'hơn ' : '') + yrs(y) + ' (' + (prep.ten || 'chỗ này') + ', linh khí ' + (prep.linhKhi?.ten || '?') + ', ' + num(prep.tuViNam, 1) + ' tu vi/năm).'; }
        else if (prep && prep.chan) x += ' Chỗ này chưa bế quan được: ' + prep.chan + '.'; }
      add(ok, 'vang', ok ? 'Tu vi đã đầy' : 'Tích đủ tu vi', x, 'Số tu vi cần lấy từ hàm game. Thời gian bế quan tính bằng đúng hàm của game ở chỗ bạn đang đứng; chỗ linh khí đậm hơn thì nhanh hơn.');
    }
    const llY = safe(() => fn('progress/lich_luyen', 'namLichLuyenCon')(nv), null);
    if (!(nv.tuVi >= need) && typeof llY === 'number' && isFinite(llY) && yN && llY < yN) add(false, 'vang', 'Lịch luyện không đủ', 'Lịch luyện chỉ đủ bế quan ~' + yrs(llY) + ', ít hơn ' + yrs(yN) + ' cần. Ra ngoài đánh trận, đi đường (hoặc bật Tự săn) để tích thêm.', 'Tính bằng hàm namLichLuyenCon của game.');
    if (Number(nv.binhCanh) > 0) { const pills = safe(() => C('progress/be_quan').breakItemsDung(ctx), []) || [];
      add(false, 'do', 'Đang kẹt bình cảnh', 'Cần đan phá bình cảnh hoặc cơ duyên bên ngoài.' + (pills.length ? ' Trong túi có: ' + pills.map((id) => itemName(ctx, id)).join(', ') + '.' : ' Trong túi chưa có đan hợp.'), 'Đan phá bình cảnh dùng khi bế quan (game tự hỏi).'); }
    if (Number(nv.thuongThe) > 0) add(false, 'do', 'Chữa thương trước', 'Đang bị thương (mức ' + nv.thuongThe + '): tu luyện chậm, đột phá dễ hỏng, thua trận dễ mất mạng. Dùng đan trị thương hoặc nghỉ ngơi.', null);
    if (dinh && dp && dp.chan) add(false, 'xanh', 'Đã tới đỉnh', String(dp.chan), null);   // 4.3: đỉnh nhân giới thì không bày tỉ lệ / tâm ma / thiêu đốt
    if (major && dp && !dinh) {
      if (dp.chan) add(false, 'do', 'Chưa đột phá được', String(dp.chan), null);
      if (typeof dp.tiLe === 'number') { const p = dp.tiLe; const src = (dp.nguon || []).map((g) => g.ten + ' ' + (g.gt >= 0 ? '+' : '') + Math.round(g.gt * 100) + '%').join('\n');
        add(p >= 0.6, p >= 0.35 ? 'vang' : 'do', 'Tỉ lệ đột phá ' + Math.round(p * 100) + '%', p >= 0.6 ? 'Đủ cao để thử.' : 'Còn thấp. Nâng bằng: đan đột phá, chỗ linh khí đậm và yên tĩnh, hộ pháp, đạo tâm.', 'Tỉ lệ gồm (số của game):\n' + src); }
      if (typeof dp.tiLe === 'number' && dp.tiLe < 1) { const e = nv.canhGioi + 1; const tt = (nv.thuongThe || 0) > 0; const d = e >= 4 || tt ? ([0.1, 0.1, 0.1, 0.1, 0.1, 0.15][e] ?? 0.1) : 0;   // 4.4: hậu quả thất bại theo luật đột phá của game 0.3.2
        const tau = e >= 3 ? Math.max(0, 0.3 - d) : 0; const tut = Math.max(0, 0.6 - Math.max(d, e >= 3 ? 0.3 : 0)); const pc = (x) => Math.round(x * 100) + '%'; const nk = Number(next?.namXungKich) || 0;
        const ds = [d ? '☠️ chết ' + pc(d) : null, tau ? '🔥 tẩu hỏa ' + pc(tau) : null, '⬇ tụt cảnh giới / tán tu vi + bị thương ' + pc(tut), '💧 chỉ hao bớt tu vi 40%'].filter(Boolean);
        G.push({ ok: true, muc: 'lam', t: 'Nếu thất bại (' + pc(1 - dp.tiLe) + ')', x: ds.join(' · ') + (nk ? ' · mất thêm ' + num(nk) + '–' + num(nk * 3) + ' năm' : ''),
          tip: 'Theo luật đột phá của game: thất bại thì rơi vào một trong các mức trên.' + (d ? (tt && e < 4 ? ' Đang mang thương thế nên có thể chết: chữa lành trước khi xung kích.' : ' Từ Nguyên Anh trở lên thất bại có thể chết.') : '') + (e >= 3 ? ' Tẩu hỏa: −5 căn cốt, +5 tâm ma, mất hết tu vi, trọng thương.' : '') + ' Có ma niệm hoặc đạo nghịch thì dễ rơi vào mức nặng hơn. Thua tâm ma thì không bao giờ vào mức nhẹ nhất.' }); }
      const dd = dp.danDung || []; const bad = (dp.pillOptions || []).filter((o) => o.reason);
      add(dd.length > 0, 'vang', dd.length ? 'Có đan dùng được khi đột phá' : 'Chưa có đan đột phá dùng được', dd.length ? dd.map((id) => itemName(ctx, id)).join(', ') : 'Mua hoặc luyện đan đột phá đúng cảnh giới (vd Trúc Cơ Đan cho Trúc Cơ). Canh ở thẻ Tìm đồ.', bad.length ? 'Đan có nhưng không hợp:\n' + bad.map((o) => itemName(ctx, o.id) + ': ' + o.reason).join('\n') : null);
      if (typeof dp.tiLeBiQuay === 'number') add(dp.tiLeBiQuay < 0.25, dp.tiLeBiQuay >= 0.5 ? 'do' : 'vang', 'Bị quấy khi đột phá: ' + Math.round(dp.tiLeBiQuay * 100) + '%', (dp.cho?.ten ? 'Chỗ đang đứng: ' + dp.cho.ten + (dp.cho.linhKhi?.ten ? ', linh khí ' + dp.cho.linhKhi.ten : '') + (dp.cho.doYen ? ', ' + dp.cho.doYen : '') + '. ' : '') + 'Chỗ yên tĩnh, động phủ có người canh thì ít bị quấy.', (dp.cho?.lyDoQuay || []).join('\n') || null);
      if (dp.tamMa) add(false, 'vang', 'Tâm ma sẽ gặp: ' + (dp.tamMa.ten || ''), 'Giữ đạo tâm cao, bớt việc ác, dùng đan định tâm nếu có.', null);
      const td = (dp.thieuDot || []).filter((t) => t.duoc && Number.isFinite(t.tiLe)); if (td.length) G.push({ ok: true, muc: 'lam', t: 'Thiêu đốt (tùy chọn)', x: td.map((t) => t.nam + ' năm: +' + Math.round(t.tiLe * 100) + '%').join(' · '), tip: 'Lựa chọn có sẵn ở màn đột phá của game. Đổi lấy tỉ lệ cao hơn, cân nhắc thọ còn lại.' });
    }
    if (nv.obstacle) { const ci = chuongInfo(); if (ci && ci.cach) G.push({ ok: true, muc: 'lam', t: '🪷 Đang mang ' + ci.ten, x: ci.cach, tip: ci.chung || null }); }   // 4.4
    if (con !== null) { const nextTho = major && next ? next.thoNguyen : null;
      const muc = con < 10 || (yN && yN > con) ? 'tim' : con < 50 ? 'do' : 'xanh';
      add(muc === 'xanh', muc, muc === 'xanh' ? 'Thọ còn đủ' : muc === 'tim' ? 'NGUY: thọ không kịp' : 'Thọ sắp cạn', 'Còn ' + yrs(Math.max(0, con)) + (yN && yN > con ? ', ít hơn thời gian bế quan cần. Cần đan tăng thọ, chỗ linh khí đậm hơn, hoặc cơ duyên.' : '.') + (nextTho ? ' Lên ' + next.ten + ' thọ gốc ' + num(nextTho) + ' năm.' : ''), null); }
    const box = el('div', S.card + ';border:1.5px solid var(--vien-muc)');
    { const h = el('div', S.h + ';display:flex;align-items:center;gap:6px;flex-wrap:wrap'); const cgDich = dinh ? 5 : dich === target && !major ? nv.canhGioi : nv.canhGioi + 1;
      const hh = dinh ? huyHieu('Nhân Gian Chí Tôn', 5, true) : huyHieu(dich, cgDich);
      const loe = (dinh ? 6 : nv.canhGioi) ; if (typeof CFG.hhCg === 'number' && loe > CFG.hhCg) hh.classList.add('htt-hh-loe'); if (CFG.hhCg !== loe) { CFG.hhCg = loe; saveCfg(); }   // 4.4: vừa đột phá thì huy hiệu loé 1 lần
      if (dinh) h.append(hh); else { h.append('🎯 Mục tiêu: lên '); h.append(hh); }
      box.append(h);
      const ng = dinh ? (CG_LA(nv.canhGioi) ? realmName(nv.canhGioi, nv.tieuCanhGioi) + ' · ' + (nghiaCG(ctx, nv.canhGioi) || '') : 'Hóa Thần Đại Viên Mãn · ' + nghiaCG(ctx, 5)) : nghiaCG(ctx, cgDich); if (ng) box.append(el('div', S.sub + ';font-style:italic;margin-top:2px', (dinh ? '' : (REALM_NGAN[cgDich] ? String(dich).replace(/ (Sơ|Trung|Hậu) kỳ$/, '') + ': ' : '')) + ng));
      if (!CG_LA(nv.canhGioi)) box.append(changDuong(nv.canhGioi, dinh));
      if (!dinh && !major && nv.canhGioi > 0) box.append(el('div', S.sub, nv.canhGioi >= cgMax ? 'Tới ' + realmName(nv.canhGioi, tmax) + ' là Nhân Gian Chí Tôn.' : 'Đại cảnh giới kế: ' + ((next?.ten) || realmName(nv.canhGioi + 1, 0).replace(/ Sơ kỳ$/, '')))); }
    const todo = G.filter((g) => !g.ok).sort((x, y) => SEV[x.muc] - SEV[y.muc]); const done = G.filter((g) => g.ok && g.muc !== 'lam'); const info = G.filter((g) => g.ok && g.muc === 'lam');
    if (!todo.length) box.append(el('div', S.txt + ';color:' + MUC.xanh + ';font-weight:700', major ? 'Đủ điều kiện. Vào Bế quan / Đột phá của game khi sẵn sàng.' : 'Đủ điều kiện, game sẽ cho lên bậc khi tu vi đầy.'));
    for (const g of todo) box.append(card((g.muc === 'tim' ? '🟣 ' : g.muc === 'do' ? '🔴 ' : '🟡 ') + g.t, g.x, g.muc, null, null, g.tip));
    if (done.length) { const d = el('div', S.txt + ';color:' + MUC.xanh, '✓ Đã ổn: ' + done.map((g) => g.t).join(' · ')); d.setAttribute('data-tip', done.map((g) => g.t + ': ' + g.x + (g.tip ? '\n' + g.tip : '')).join('\n\n')); box.append(d); }
    for (const g of info) { const d = el('div', S.sub, 'ⓘ ' + g.t + ': ' + g.x); if (g.tip) d.setAttribute('data-tip', g.tip); box.append(d); }
    box.append(el('div', S.sub, 'Màu theo game: 🟢 ổn · 🟡 nên để ý · 🔴 cần làm · 🟣 nguy cấp. Chạm vào dòng để xem chi tiết.'));
    if (major) box.append(el('div', S.sub + ';font-style:italic', 'Nên lưu tiến trình trước khi đột phá (Cấu hình → Lưu tiến trình), lỡ thất bại còn nạp lại được.'));
    a.append(box);
    safe(() => tuLuyenFolds(a, ctx, nv, major, next));
  }
  // dòng gập ▸ / ▾, nhớ trạng thái
  const fold = (key, title, sub, build, muc) => { const w = el('div', S.card + ';padding:0;gap:0' + (muc ? ';border-left:4px solid ' + MUC[muc] : ''));
    const h = el('button', 'display:flex;gap:8px;align-items:center;width:100%;padding:8px 10px;background:none;border:0;cursor:pointer;text-align:left;color:var(--muc);touch-action:manipulation'); h.type = 'button';
    const sg = el('span', 'flex:0 0 14px;color:var(--chu-do,#7a1f1a);font-weight:700;' + F(13)); const tb = el('span', 'flex:1;min-width:0;display:grid'); tb.append(el('span', 'font-weight:700;' + F(13), title)); if (sub) tb.append(el('span', S.sub, sub)); h.append(sg, tb);
    const body = el('div', 'display:grid;gap:4px;padding:0 10px 9px;min-width:0'); const k = 'f_' + key;
    const draw = () => { const on = !!OPEN[k]; sg.textContent = on ? '▾' : '▸'; body.replaceChildren(); body.style.display = on ? 'grid' : 'none'; if (on) { try { build(body); } catch (e) { note(e); body.append(el('div', S.sub, 'Lỗi: ' + (e.message || e))); } } };
    h.onclick = () => { OPEN[k] = !OPEN[k]; lsSet('open', OPEN); draw(); }; w.append(h, body); draw(); return w; };
  // 4.2: ảnh nhân vật dùng bộ mặt có sẵn của game (không thêm dung lượng), cố định theo kiếp
  // ── 4.5: Build hợp tư chất — gợi ý từ linh căn + thể chất + tông môn, đọc đúng dữ liệu game, chỉ gợi ý không ép ──
  const HE_MAU = { kim: '#c9a227', moc: '#2f7a3a', thuy: '#3a7bd5', hoa: '#c0392b', tho: '#a9772f', loi: '#8a4fc0', bang: '#4aa3c7', phong: '#2f8f6b', am: '#6a5a8a', duong: '#d08a2a' };
  const heSpan = (h) => el('span', 'font-weight:700;color:' + (HE_MAU[h] || 'var(--muc)'), HE_TEN[h] || h);
  const TC_TEN = { toc_do: 'tốc độ tu', phan_phe: 'phản phệ', kiem_uy_luc: 'uy lực kiếm', the_uy_luc: 'uy lực thể tu', doc_uy_luc: 'uy lực độc', doc_duong: 'độc dưỡng', doc_tang: 'độc tăng', kinh_lo_toi_da: 'số ô kinh mạch', khi_huyet: 'khí huyết', hoan_my_khi_huyet: 'khí huyết hoàn mỹ', han_the: 'hộ thể', ho_the: 'hộ thể', ho_the_nguong: 'ngưỡng hộ thể', ho_the_tran: 'hộ thể trận', than_am: 'thần ấm', dan_tran: 'đan trận', doat_sinh: 'đoạt sinh', ep_am: 'ép âm', ep_bang: 'ép băng', khang_hieu_ung: 'kháng hiệu ứng', khang_doc: 'kháng độc', khang_hoa: 'kháng Hỏa', khang_bang: 'kháng Băng', duoc_khang: 'kháng dược', tho_pham_nhan: 'thọ phàm nhân' };
  const tcDacTinh = (dt, heCo) => { const out = []; if (!dt) return out; const pct = (v) => (v >= 0 ? '+' : '') + Math.round(v * 100) + '%';
    for (const [k, v] of Object.entries(dt)) {
      if (k === 'uy_luc_he' && v && typeof v === 'object') { for (const [h, g] of Object.entries(v)) { const hop = heCo.includes(h); out.push([hop ? '#2f7a3a' : '#9a8f80', pct(g) + ' uy lực ' + (HE_TEN[h] || h) + (hop ? '' : ' (chưa có hệ này)')]); } continue; }
      if (k === 'phan_phe') { out.push(['#b8322a', 'phản phệ ' + (v > 1 ? '+' + Math.round((v - 1) * 100) + '%' : pct(v))]); continue; }
      if (/^khang_/.test(k) && !TC_TEN[k]) { const h = k.slice(6); out.push(['#2f7a3a', pct(v) + ' kháng ' + (HE_TEN[h] || h)]); continue; }
      if (typeof v === 'number') { const bad = k === 'phan_phe'; out.push([bad || v < 0 ? '#b8322a' : '#2f7a3a', pct(v) + ' ' + (TC_TEN[k] || k.replace(/_/g, ' '))]); }
    } return out; };
  const tongMonGan = (ctx) => { const out = []; const dd = (ctx.run.theGioi && ctx.run.theGioi.dangDien) || [];
    for (const e of dd) { if (e.id !== 'world.tong_mon_tuyen_do') continue; const y = travelY(ctx, e.slot); out.push({ ten: e.ten || placeName(ctx, e.slot), y: (typeof y === 'number' ? y : null) }); }
    out.sort((a, b) => (a.y == null ? 1e9 : a.y) - (b.y == null ? 1e9 : b.y)); return out.slice(0, 3); };
  const buildNav = (ctx) => { const nav = el('div', 'display:flex;flex-wrap:wrap;gap:4px;margin-top:2px');
    const go = (gk, ik, lbl) => btn(lbl, () => { act('build→' + gk + '/' + ik); for (const l of [...LIVE]) safe(() => l.open && l.open(gk, ik)); }, 'nut-nho');
    nav.append(go('tl', 'km', '→ Kinh mạch'), go('tim', 'tk', '→ Tìm công pháp'), go('tl', 'mt', '→ Đột phá'));
    if (!ownSect(ctx)) nav.append(go('th', 'tm', '→ Tông môn')); return nav; };
  const buildCard = (ctx) => section('nv_build', '🧬 Build hợp tư chất', (b) => {
    const nv = ctx && ctx.run && ctx.run.nhanVat;
    if (!nv || !nv.linhCan || !nv.theChat) { b.append(el('div', S.sub, 'Vào kiếp rồi mình gợi ý build theo tư chất của bạn 🐾')); return; }
    const heCo = nv.linhCan.he || []; const lcDef = safe(() => ctx.content.linhCan.get('linh_can.' + nv.linhCan.pham), null); const tcDef = safe(() => ctx.content.theChat.get(nv.theChat), null);
    const tz = el('div', S.card);
    { const l1 = el('div', 'font-size:13px'); l1.append(el('b', null, 'Linh căn: '), document.createTextNode(((lcDef && lcDef.ten) || nv.linhCan.pham || '?') + ' — ')); heCo.forEach((h, i) => { if (i) l1.append(document.createTextNode(' · ')); l1.append(heSpan(h)); }); if (!heCo.length) l1.append(document.createTextNode('vô hệ')); tz.append(l1); }
    if (tcDef) { const l2 = el('div', 'font-size:13px;margin-top:2px'); l2.append(el('b', null, 'Thể chất: '), document.createTextNode((tcDef.ten || '') + ' — ')); const seg = tcDacTinh(tcDef.dac_tinh, heCo); if (!seg.length) l2.append(el('span', 'color:#9a8f80', 'bình thường')); seg.forEach((s, i) => { if (i) l2.append(el('span', 'color:#9a8f80', ' · ')); l2.append(el('span', 'color:' + s[0], s[1])); }); tz.append(l2); }
    b.append(tz);
    const g = el('div', S.card); g.append(el('div', 'font-weight:700;color:var(--muc);margin-bottom:2px', '👉 Nên build'));
    { const d = el('div', 'font-size:13px'); d.append(document.createTextNode('• Theo hệ ')); heCo.forEach((h, i) => { if (i) d.append(document.createTextNode(' / ')); d.append(heSpan(h)); }); d.append(document.createTextNode(heCo.length > 1 ? ' — chọn một bộ công pháp mạnh nhất bạn có, đừng ôm hết cho loãng.' : heCo.length ? ' — chọn công pháp cùng hệ.' : ' — vô linh căn: cần công pháp mới vào Luyện Khí được.')); g.append(d); }
    g.append(el('div', 'font-size:13px', '• Kinh mạch: đặt món lên ô đúng màu hệ, nối thông về đan điền.'));
    const tui = nv.tuiDo || {}; const fits = Object.keys(tui).filter((id) => tui[id] > 0).map((id) => ctx.content.items.get(id)).filter((it) => it && hopToi(ctx, it)).sort((x, y) => (y.pham_cap || 0) - (x.pham_cap || 0));
    if (fits.length) { const it0 = fits.find((it) => it.loai === 'cong_phap') || fits[0]; g.append(el('div', 'font-size:13px', '• Đang có ' + it0.ten + ' hợp bạn — đặt lên kinh mạch.')); }
    else g.append(el('div', 'font-size:13px;color:#9a8f80', '• Chưa có công pháp hợp hệ trong túi — xem mục Tìm.'));
    const pp = tcDef && tcDef.dac_tinh && tcDef.dac_tinh.phan_phe; if (typeof pp === 'number' && pp > 1) g.append(el('div', 'font-size:13px;color:#b8322a', '• Tránh công pháp tà / ma đạo — thể chất phản phệ nặng.'));
    b.append(g);
    if (!ownSect(ctx)) { const tms = tongMonGan(ctx); const tb = el('div', S.card); tb.append(el('div', 'font-weight:700;color:var(--muc);margin-bottom:2px', '🏯 Tông môn đang mở tuyển'));
      if (tms.length) { for (const t of tms) tb.append(el('div', 'font-size:13px', '• ' + t.ten + (t.y !== null ? ' · ' + (t.y === 0 ? 'tại đây' : 'đi ' + yrs(t.y)) : ''))); tb.append(el('div', S.sub, 'Gần nhất lên đầu. Game không ghi tông theo tư chất, nên chọn theo đường gần và kịp kỳ tuyển.')); }
      else tb.append(el('div', S.sub, 'Chưa thấy tông mở tuyển gần bạn. Để ý tin tuyển đồ trong Hộp tin.'));
      b.append(tb); }
    b.append(buildNav(ctx));
    b.append(el('div', S.sub + ';margin-top:4px', 'Gợi ý theo tư chất và cảnh giới hiện tại — không phải luật. Tu sao hợp bạn là được 🐾'));
  }, true);

  const nvDau = (ctx) => { const r = ctx.run; const nv = r.nhanVat; const c = el('div', S.card + ';display:flex;gap:10px;align-items:center');
    const cgN = Math.max(0, Math.min(5, nv.canhGioi | 0)); const tmaxN = safe(() => C('kernel/realms').TIEU_MAX, 3) ?? 3; const dinhN = (nv.canhGioi | 0) >= (safe(() => C('kernel/realms').CANH_GIOI_MAX, 5) ?? 5) && nv.tieuCanhGioi >= tmaxN;   /* 4.4.4: so cảnh giới thật, không kẹp 5 */   // 4.4.1
    const w = el('span', 'flex:0 0 64px;width:64px;height:64px;border-radius:8px;overflow:hidden;border:2px solid ' + REALM_MAU[cgN] + ';box-shadow:0 0 0 1px ' + (dinhN ? '#e8b93a' : 'transparent') + ';background:var(--nen-hud);display:grid;place-items:center;font-weight:700;color:var(--chu-do,#7a1f1a);' + F(26), String(nv.ten || '?').trim().slice(0, 1));
    const u = safe(() => TT.assets.npcFace('nguoi_choi.' + r.seed, nv.gioiTinh, Math.max(16, Math.floor(r.nam - (nv.namSinh ?? r.nam - 20)))), null);
    if (u) { const im = el('img', 'width:100%;height:100%;object-fit:cover;object-position:top'); im.alt = ''; im.decoding = 'async'; im.draggable = false; im.onload = () => { if (w.firstChild && w.firstChild.nodeType === 3) w.firstChild.remove(); }; im.onerror = () => im.remove(); im.src = u; w.append(im); }
    const tc = safe(() => ctx.content.theChat.get(nv.theChat)?.ten, null); const lc = nv.linhCan ? (({ thien: 'Thiên', dia: 'Địa', huyen: 'Huyền', hoang: 'Hoàng', pham: 'Phàm', tap: 'Tạp' })[nv.linhCan.pham] || nv.linhCan.pham || '') + ' linh căn ' + (nv.linhCan.he || []).map((h) => ({ kim: 'Kim', moc: 'Mộc', thuy: 'Thủy', hoa: 'Hỏa', tho: 'Thổ' })[h] || h).join('·') : null;
    const t = el('div', 'display:grid;gap:1px;min-width:0'); t.append(el('div', 'font-weight:700;color:var(--muc);' + F(15), nv.ten || 'Đạo hữu'), (() => { const d = el('div', 'display:flex;align-items:center;gap:5px;flex-wrap:wrap;margin:2px 0'); const hh = huyHieu(safe(() => realmName(nv.canhGioi, nv.tieuCanhGioi), '') || '', cgN); hh.style.fontSize = '13px'; d.append(hh);
      if (dinhN) { const ct = huyHieu('Nhân Gian Chí Tôn', 5, true); ct.style.fontSize = '11.5px'; d.append(ct); }
      const k = dinhN ? 6 : cgN; if (typeof CFG.hhCgNv === 'number' && k > CFG.hhCgNv) hh.classList.add('htt-hh-loe'); if (CFG.hhCgNv !== k) { CFG.hhCgNv = k; saveCfg(); } return d; })(), el('div', S.sub, [tc, lc].filter(Boolean).join(' · ')));
    const o0 = el('div', 'display:grid;gap:4px'); const top = el('div', 'display:flex;gap:10px;align-items:center'); top.append(w, t); c.style.display = 'block'; o0.append(top); if (!CG_LA(nv.canhGioi)) o0.append(changDuong(cgN, dinhN)); c.append(o0); return c; };
  const npcPic = (ctx, id, n, size) => { size = size || 40; const nam = ctx.run.nam; const ap = C('character/appearance'); const dead = n.song === false;
    const w = el('span', 'flex:0 0 ' + size + 'px;width:' + size + 'px;height:' + size + 'px;border-radius:6px;overflow:hidden;border:1px solid var(--vien-muc);background:var(--nen-hud);display:grid;place-items:center;' + F(18), DP_ICON[n.danhPhan] || '🙂');
    const u = safe(() => { const age = Math.floor((dead ? (n.namMat ?? nam) : nam) - n.namSinh); const key = ap.npcFaceKey ? ap.npcFaceKey(id, n) : (n.faceKey ?? id);
      return TT.assets.npcFace(key, n.gioiTinh, ap.npcFaceAge ? ap.npcFaceAge(n, age) : age, n.danhPhan, ap.npcFaceGroup ? ap.npcFaceGroup(n, age) : n.faceGroup); }, null);
    if (u) { const im = el('img', 'width:100%;height:100%;object-fit:cover;object-position:top' + (dead ? ';filter:grayscale(1);opacity:.6' : '')); im.alt = ''; im.decoding = 'async'; im.loading = 'lazy'; im.draggable = false;
      im.onload = () => { if (w.firstChild && w.firstChild.nodeType === 3) w.firstChild.remove(); }; im.onerror = () => im.remove(); im.src = u; w.append(im); } return w; };
/*@HET keo_xep*/
/*@KHOI du_doan v2*/
  // ── Dự đoán đột phá: đúng công thức thất bại của game (progress/dot_pha.thatBai), tính theo xác suất, không soi trước số ngẫu nhiên ──
  const DEATH_RISK = { easy: 0.5, normal: 1, hardcore: 1.5, oneLife: 2 };
  const duDoanDotPha = (ctx, nv, dp) => { if (!dp || typeof dp.tiLe !== 'number') return null; const B = C('balance/breakthrough') || {};
    const t = nv.canhGioi + 1; const injured = Number(nv.thuongThe) > 0; const risk = DEATH_RISK[ctx.run.difficulty] ?? 1;
    const DB = B.FAIL_DEATH_BELOW || [0.1, 0.1, 0.1, 0.1, 0.1, 0.15]; const FIRE = B.FAIL_FIRE_BELOW ?? 0.3; const BACK = B.FAIL_SETBACK_BELOW ?? 0.6; const KEEP = B.FAIL_KEEP_TU_VI ?? 0.8;
    const dT = (t >= 4 || injured) ? Math.min(1, (DB[t] ?? DB[DB.length - 1]) * risk) : 0; const fT = t >= 3 ? FIRE : 0;
    const pChet = dT; const pTau = Math.max(0, fT - dT); const pLui = Math.max(0, BACK - Math.max(dT, fT)); const pNhe = Math.max(0, 1 - Math.max(BACK, dT));
    const f = 1 - dp.tiLe; return { thanh: dp.tiLe, chet: f * pChet, tau: f * pTau, lui: f * pLui, nhe: f * pNhe, keep: KEEP, t, injured, risk }; };
  const PHAM_DP = { ha: 'Hạ', trung: 'Trung', thuong: 'Thượng', hoan_my: 'Hoàn mỹ' };
  const itemsBy = (ctx, test) => [...ctx.content.items.values()].filter((it) => safe(() => test(it, JSON.stringify(it.dung || '')), false)).sort((p, q) => (p.pham_cap ?? 0) - (q.pham_cap ?? 0) || (p.gia || 0) - (q.gia || 0));
  const itemLines = (b, ctx, list, extra) => { const tui = ctx.run.nhanVat.tuiDo || {};
    if (!SHOP.idx && !SHOP.busy) safe(() => buildShopIndex(ctx));
    if (!list.length) { b.append(el('div', S.sub, 'Dữ liệu game không có món nào loại này.')); return; }
    for (const it of list) { const have = tui[it.id] || 0; const wb = whereBuyText(ctx, it.id);
      const l = line((have ? '✓ ' : '· ') + it.ten + (PHAM[it.pham_cap] ? ' (' + PHAM[it.pham_cap] + ' phẩm)' : '') + (extra ? ' · ' + extra(it) : '') + ' · có ' + have, null, have ? MUC.xanh : null);
      l.setAttribute('data-tip', it.ten + (it.mo_ta ? ': ' + it.mo_ta : '') + '\n' + (wb ? 'Đang bày bán: ' + wb.slice(2) + '.\n' : (SHOP.busy ? 'Đang dò kệ các tiệm…\n' : 'Chưa thấy tiệm đã khám phá nào đang bày bán.\n')) + GRADE_RULE(it)); b.append(l);
      if (wb && !have) { const wn = whereBuyNode(ctx, it.id, 1); if (wn) { wn.style.paddingLeft = '14px'; b.append(wn); } }
    } };
  // 3.1.1 · Nâng phẩm chất cảnh giới đang ở: dưỡng phẩm (tới Thượng) hoặc trùng kết (tới Hoàn mỹ), số lấy từ game (prepareReforge, nurtureBlockReason)
  const PHAM_BAC = ['ha', 'trung', 'thuong', 'hoan_my'];
  const phamGoiY = (ctx, nv) => { const B = C('balance/breakthrough'); const cg = nv.canhGioi | 0; const GR = B.GRADE_REALMS || [2, 3, 4, 5];
    const cur = (nv.phamChat || {})[cg]; if (!GR.includes(cg) || !cur || cur === 'hoan_my') return null; const bac = PHAM_BAC.indexOf(cur); const g = G(); const tui = nv.tuiDo || {};
    const cap = Number(B.NURTURE_CAP ?? 2); const dpOf = (it) => (it.dung || []).find((x) => x && x.duong_pham)?.duong_pham;
    const nb = safe(() => fn('progress/grade', 'nurtureBlockReason')(nv, cg), 'x');
    const duong = bac < cap && !nb ? itemsBy(ctx, (it) => { const x = dpOf(it); return x && x.canh_gioi === cg; }) : [];
    const tab = safe(() => g.breakthroughTabs?.().trungKet, null); const base = safe(() => g.prepareReforge({ dan: [] }), null);
    let tot = null; if (base && !base.chan) { const ds = (base.danDung || []).slice(0, 8); const thu = [[]]; for (let i = 0; i < ds.length; i++) { thu.push([ds[i]]); for (let j = i + 1; j < ds.length; j++) thu.push([ds[i], ds[j]]); }
      const diem = (pr) => { const pb = pr.phanBo || []; const x = (k) => pb.find((y) => y.pham === k)?.xs || 0; return [x('hoan_my'), pb.reduce((t, y) => t + PHAM_BAC.indexOf(y.pham) * y.xs, 0)]; };
      for (const dan of thu) { const pr = safe(() => (dan.length ? g.prepareReforge({ dan }) : base), null); if (!pr || pr.chan) continue; const d = diem(pr);
        if (!tot || d[0] > tot.d[0] + 1e-9 || (Math.abs(d[0] - tot.d[0]) < 1e-9 && d[1] > tot.d[1])) tot = { dan, pr, d }; } }
    const danMua = itemsBy(ctx, (it) => (it.dot_pha?.pham || 0) > 0 && (it.dot_pha.canh_gioi_toi_da === undefined || it.dot_pha.canh_gioi_toi_da >= cg) && !tui[it.id]).sort((p, q) => (q.dot_pha.pham || 0) - (p.dot_pha.pham || 0)).slice(0, 3);
    return { cg, cur, bac, cap, nb, duong, tab, base, tot, danMua }; };
  function phamCard(a, ctx, nv) {
    if (CFG.nhacPham === false) return; const x = safe(() => phamGoiY(ctx, nv), null); if (!x) return; const R = C('kernel/realms'); const tenCg = (R.CANH_GIOI || [])[x.cg]?.ten || 'Cảnh giới ' + x.cg; const tui = nv.tuiDo || {};
    const pct = (v) => (v > 0 && v < 0.01 ? '<1' : Math.round(v * 100)) + '%';
    const c = card('💎 Nâng phẩm ' + tenCg + ': đang ' + PHAM_DP[x.cur] + ', lên Hoàn mỹ được', 'Phẩm càng cao, đột phá càng đả thông nhiều kinh mạch; Hoàn mỹ thêm huyệt. Game cho 2 cách, chỉ áp cho cảnh giới đang ở:', 'vang');
    // 1. Dưỡng phẩm
    c.append(nhomT('① Dưỡng phẩm (an toàn, tối đa ' + PHAM_DP[PHAM_BAC[x.cap]] + ')'));
    if (x.bac >= x.cap) c.append(el('div', S.sub, 'Đã ' + PHAM_DP[x.cur] + ': dưỡng phẩm chỉ tới ' + PHAM_DP[PHAM_BAC[x.cap]] + ', muốn Hoàn mỹ phải trùng kết.'));
    else if (x.nb) c.append(el('div', S.sub, 'Không dưỡng được: ' + x.nb + '.'));
    else if (!x.duong.length) c.append(el('div', S.sub, 'Dữ liệu game không có đan dưỡng phẩm cho ' + tenCg + '.'));
    else for (const it of x.duong.slice(0, 3)) { const co = Math.floor(tui[it.id] || 0); c.append(line((co ? '✓ ' : '· ') + it.ten + (co ? ' · có ' + co + ': dùng ở túi đồ của game' : ''), null, co ? MUC.xanh : null)); if (!co) { const w = whereBuyNode(ctx, it.id, 2); if (w) { w.style.paddingLeft = '14px'; c.append(w); } else c.append(el('div', S.sub + ';padding-left:14px', 'Chưa thấy tiệm đã khám phá nào bán.')); } }
    // 2. Trùng kết
    c.append(nhomT('② Trùng kết (phá đi kết lại, có rủi ro)'));
    const chan = x.tab?.chan || x.base?.chan; if (!x.base || chan) c.append(el('div', S.sub, 'Lúc này chưa trùng kết được' + (chan ? ': ' + chan : '') + '.'));
    else { const t = x.tot || { dan: [], pr: x.base }; const pr = t.pr;
      c.append(el('div', S.txt, (t.dan.length ? 'Tổ hợp đan tốt nhất trong túi: ' + t.dan.map((id) => itemName(ctx, id)).join(' + ') : 'Không có đan phẩm chất trong túi') + ' · tốn ' + yrs(pr.nam || 0) + ' · tu vi về Sơ kỳ.'));
      c.append(el('div', S.txt + ';font-weight:700', 'Ra: ' + (pr.phanBo || []).filter((y) => y.xs > 0).map((y) => PHAM_DP[y.pham] + ' ' + pct(y.xs)).join(' · ')));
      if (pr.tauHoa > 0) c.append(line('⚠ Tẩu hỏa ' + pct(pr.tauHoa) + ' (ra Hạ, tổn căn cơ)' + (pr.chet > 0 ? ' · trong đó chết ' + pct(pr.chet) : ''), null, pr.chet > 0 ? MUC.tim : MUC.do));
      const hmy = (pr.phanBo || []).find((y) => y.pham === 'hoan_my')?.xs || 0; const tutHon = (pr.phanBo || []).filter((y) => PHAM_BAC.indexOf(y.pham) < x.bac).reduce((s0, y) => s0 + y.xs, 0);
      c.append(el('div', S.sub, pr.chet > 0 && hmy >= 0.5 ? 'Cân nhắc: Hoàn mỹ ' + pct(hmy) + ' nhưng có thể chết ' + pct(pr.chet) + '. Sao lưu kiếp trước khi thử.' : hmy >= 0.5 && tutHon < 0.2 ? 'Đáng thử: nhiều khả năng lên Hoàn mỹ.' : tutHon >= 0.3 ? 'Chưa nên: dễ ra thấp hơn phẩm đang có (' + pct(tutHon) + '). Kiếm thêm đan phẩm chất trước.' : 'Cân nhắc: có may rủi, nên Sao lưu kiếp trước.'));
      if (x.danMua.length) { c.append(el('div', S.sub, 'Đan phẩm chất nên kiếm thêm (game kiểm lại có hợp không khi trùng kết):')); for (const it of x.danMua) { c.append(line('· ' + it.ten + ' · +' + it.dot_pha.pham + ' phẩm')); const w = whereBuyNode(ctx, it.id, 1); if (w) { w.style.paddingLeft = '14px'; c.append(w); } } }
      if (typeof G().dotPha === 'function') c.append(row(btn('▶ Mở màn trùng kết của game', () => { act('mở trùng kết'); WIN.close(); safe(() => G().dotPha('trung_ket')); }, 'nut-chinh'), btn('💾 Sao lưu kiếp trước', async () => { const ok = await saoLuu('tay'); toast(ok ? 'Đã sao lưu kiếp.' : 'Chưa sao lưu được.'); }, 'nut-phu'))); }
    c.append(row(btn('🔕 Không nhắc nữa', () => { CFG.nhacPham = false; saveCfg(); act('tắt nhắc phẩm'); toast('Đã tắt. Bật lại ở mục 💎 Phẩm chất đột phá bên dưới.'); WIN.close(); }, 'nut-nho')));
    c.append(el('div', S.sub, 'Mod chỉ tính và gợi ý, không tự trùng kết. Số % lấy đúng hàm của game (prepareReforge), có may rủi.')); a.append(c); }
  function tuLuyenFolds(a, ctx, nv, major, next) {
    safe(() => phamCard(a, ctx, nv));
    const g = G(); const cg1 = nv.canhGioi + 1; const R = C('kernel/realms');
    const dp = major ? safe(() => g.chuanBiDotPha({ dan: [], thieuDot: 0 }), null) : null;
    a.append(nhomT('Cẩm nang tu luyện (chạm ▸ để mở)'));
    const cs = nv.chiSo || {}; const tm = Number(cs.tam_ma) || 0; const nghiep = Math.min(Number(nv.karmaDemon) || 0, tm);
    const pct = (x) => (x * 100 < 1 && x > 0 ? '<1' : Math.round(x * 100)) + '%';
    const dd = duDoanDotPha(ctx, nv, dp);
    if (dd && dd.thanh < 0.7 && !(CFG.goiYDaBo || {})['km_dp|' + seedKey() + '|' + nv.canhGioi]) a.append(goiY('km_dp|' + seedKey() + '|' + nv.canhGioi, card(null, '⚠ Tỉ lệ đột phá đang ' + pct(dd.thanh) + '. Xếp kinh mạch kiểu Đột phá (dồn đột phá, kháng tâm ma) có thể tăng thêm.', 'vang'), btn('Mở Kinh mạch', () => { CFG.kmMuc = 'dotpha'; saveCfg(); act('lộ trình → kinh mạch đột phá'); for (const l of [...LIVE]) safe(() => l.open && l.open('tl', 'km')); }, 'nut-nho')));   // 4.3: gợi ý nhẹ, bỏ qua là thôi
    a.append(fold('dudoan', '🔮 Dự đoán đột phá (giả định)', dd ? 'Thành ' + pct(dd.thanh) + (dd.chet > 0 ? ' · có thể chết ' + pct(dd.chet) : '') + (dd.tau > 0 ? ' · tẩu hỏa ' + pct(dd.tau) : '') : 'Có khi tới lúc đột phá đại cảnh giới', (b) => {
      if (!dd) { b.append(el('div', S.sub, 'Chỉ tính được khi đang ở Đại viên mãn, sắp đột phá đại cảnh giới.')); return; }
      const L2 = (t, x, m) => { const l = line(t + ': ' + pct(x), null, m ? MUC[m] : null); if (m === 'tim' || m === 'do') l.style.fontWeight = '700'; b.append(l); };
      L2('✓ Thành công', dd.thanh, 'xanh'); L2('Thất bại nhẹ (giữ ' + Math.round(dd.keep * 100) + '% tu vi)', dd.nhe); L2('Thất bại: tán tu vi hoặc tụt bậc nhỏ, bị thương, tắc 1 đoạn kinh mạch', dd.lui, 'vang');
      if (dd.t >= 3) L2('Tẩu hỏa nhập ma: −5 căn cốt, tu vi về 0, trọng thương, tổn kinh mạch', dd.tau, 'do');
      L2('Thân tử đạo tiêu (chết)', dd.chet, dd.chet > 0 ? 'tim' : null);
      b.append(el('div', S.sub, 'Theo công thức thất bại của game: thất bại thì tung một số ngẫu nhiên; dưới ' + Math.round((C('balance/breakthrough')?.FAIL_FIRE_BELOW ?? 0.3) * 100) + '% là tẩu hỏa (khi lên ' + ((C('kernel/realms').CANH_GIOI || [])[3]?.ten || '') + ' trở lên), dưới ' + Math.round((C('balance/breakthrough')?.FAIL_SETBACK_BELOW ?? 0.6) * 100) + '% là tụt. Có thể chết khi lên ' + ((C('kernel/realms').CANH_GIOI || [])[4]?.ten || '') + ' trở lên hoặc khi đang bị thương; độ khó ' + ({ easy: 'Thuận Thiên', normal: 'Trung Đạo', hardcore: 'Nghịch Thiên' }[ctx.run.difficulty] || '') + ' nhân rủi ro chết ×' + dd.risk + '.'));
      if (dd.injured) b.append(line('⚠ Đang bị thương: thất bại lúc này có thể chết. Chữa thương trước khi đột phá.', null, MUC.tim));
      if (dp.tamMa) b.append(el('div', S.txt, 'Tâm ma kiếp sẽ gặp: ' + (dp.tamMa.ten || '?') + '. Thắng: tâm ma giảm một nửa rồi mới tung tỉ lệ. Thua: chắc chắn thất bại và mất kết cục nhẹ nhất. Bỏ chạy: thất bại nhẹ (giữ tu vi), tâm ma tăng.'));
      b.append(giaiThich('Giả định: chưa tính đan và thiêu đốt bạn sẽ chọn ở màn Đột phá (chọn thêm thì tỉ lệ thành công tăng, game tính lại). Ma niệm (đường ma tu, tâm ma vượt đạo tâm) hay điểm nghịch kinh mạch làm kết cục xấu dễ ra hơn. Mod không soi trước số ngẫu nhiên của game.'));
    }, dd && dd.chet > 0 ? 'tim' : dd && dd.tau > 0.1 ? 'do' : null));
    a.append(fold('tamma', '👁 Tâm ma và nghiệp' + (tm ? ': ' + num(tm) : ''), nghiep ? 'Trong đó ' + num(nghiep) + ' là nghiệp' : 'Chỉ số ẩn ảnh hưởng đột phá', (b) => {
      b.append(el('div', S.txt, 'Tâm ma: ' + num(tm) + ' · đạo tâm: ' + num(cs.dao_tam ?? 0) + ' · khí vận: ' + num(cs.khi_van ?? 0) + (nv.path ? ' · đường tu: ' + ({ chinh: 'chính đạo', ta: 'ma đạo' }[nv.path] || nv.path) : '')));
      if (nghiep) b.append(line('Phần tâm ma do nghiệp: ' + num(nghiep) + '. Theo game, phần này tính riêng trong tâm ma (nghiệp không mất đi như tâm ma thường).', null, MUC.vang));
      b.append(giaiThich('Theo game: tâm ma càng cao càng khó đột phá; tâm ma ăn mòn đạo tâm. Đánh linh thú hiền, làm việc ác thì tâm ma tăng. Đi ma đạo mà tâm ma vượt mức đạo tâm giữ nổi thì sinh ma niệm, đột phá thất bại sẽ nặng hơn.'));
    }, tm > (Number(cs.dao_tam) || 0) ? 'do' : nghiep ? 'vang' : null));
    // 1. Phẩm chất đột phá
    a.append(fold('pham', '💎 Phẩm chất đột phá: Hạ → Hoàn mỹ', dp && Array.isArray(dp.pham) ? 'Lần tới dự kiến: ' + dp.pham.map((x) => PHAM_DP[x] || x).join(' → ') : 'Áp dụng khi đột phá đại cảnh giới', (b) => {
      const pc = Object.entries(nv.phamChat || {}); if (pc.length) b.append(el('div', S.txt, 'Đã đạt: ' + pc.map(([k, v]) => ((R.CANH_GIOI || [])[k]?.ten || 'Cảnh giới ' + k) + ' ' + (PHAM_DP[v] || v)).join(' · ')));
      if (dp && Array.isArray(dp.pham)) b.append(el('div', S.txt + ';font-weight:700', 'Lên ' + (next?.ten || 'cảnh giới mới') + ': dự kiến ' + dp.pham.map((x) => PHAM_DP[x] || x).join(' → ') + ' (khoảng game tính, có may rủi).'));
      b.append(giaiThich('Theo code game: phẩm nền = 1 + bậc đột phá của linh căn + phẩm của các đan phẩm chất dùng khi đột phá (mỗi loại 1 viên). Thiêu đốt từ mức 2 trở lên làm tụt 1 bậc. Tẩu hỏa thì ra Hạ. Phẩm càng cao, đột phá càng đả thông nhiều kinh mạch; Hoàn mỹ còn thêm huyệt.'));
      if (dp && Array.isArray(dp.capOptions) && dp.capOptions.length) b.append(el('div', S.sub, 'Màn đột phá của game cho tự hạ trần phẩm để đổi lấy tỉ lệ: ' + dp.capOptions.map((o) => 'tối đa ' + (PHAM_DP[o.cap] || o.cap) + ' +' + Math.round(o.bonus * 1000) / 10 + '%').join(' · ') + '.'));
      b.append(nhomT('Đan phẩm chất (nâng phẩm khi đột phá)'));
      itemLines(b, ctx, itemsBy(ctx, (it) => (it.dot_pha?.pham || 0) > 0 && (it.dot_pha.canh_gioi_toi_da === undefined || it.dot_pha.canh_gioi_toi_da >= cg1)), (it) => '+' + it.dot_pha.pham + ' phẩm' + (it.dot_pha.canh_gioi_toi_da !== undefined ? ', tới ' + ((R.CANH_GIOI || [])[it.dot_pha.canh_gioi_toi_da]?.ten || '') : ''));
      b.append(nhomT('Dưỡng phẩm (nâng phẩm sau khi đã đột phá)'));
      const dpOf = (it) => (it.dung || []).find((x) => x && x.duong_pham)?.duong_pham;
      itemLines(b, ctx, itemsBy(ctx, (it) => { const x = dpOf(it); return x && (x.canh_gioi === nv.canhGioi || x.canh_gioi === cg1); }), (it) => 'dưỡng phẩm ' + ((R.CANH_GIOI || [])[dpOf(it).canh_gioi]?.ten || '') + (dpOf(it).nam ? ', ' + dpOf(it).nam + ' năm' : ''));
      b.append(giaiThich('Chỉ hiện đan đúng cảnh giới hiện tại và cảnh giới kế. Mỗi đan dưỡng phẩm chỉ dùng cho đúng cảnh giới ghi trên đan, mỗi cảnh giới một lần (game ghi lại); dưỡng phẩm tối đa Thượng, Hoàn mỹ chỉ có khi đột phá hoặc trùng kết.'));
      b.append(batTat('Nhắc nâng phẩm khi cảnh giới đang ở chưa Hoàn mỹ', () => CFG.nhacPham !== false, (v) => { CFG.nhacPham = v; }, 'Bật (mặc định): Lộ trình hiện thẻ gợi ý dưỡng phẩm / trùng kết, có tỉ lệ ra từng phẩm theo đúng hàm của game.'));
    }, dp && Array.isArray(dp.pham) && dp.pham[dp.pham.length - 1] !== 'hoan_my' ? 'vang' : null));
    // 2. Bình cảnh
    const bc = Number(nv.binhCanh) || 0;
    a.append(fold('binh', '🧱 Bình cảnh' + (bc > 0 ? ': đang kẹt' : ''), bc > 0 ? 'Cần đan phá bình cảnh hoặc cơ duyên' : 'Chưa kẹt. Biết trước để chuẩn bị', (b) => {
      b.append(giaiThich('Kẹt bình cảnh thì tu vi không lên. Theo game: dùng đan phá bình cảnh khi bế quan (game tự hỏi), hoặc gặp cơ duyên làm bình cảnh lỏng đi hay vỡ tung.'));
      const pbOf = (it) => (it.dung || []).find((x) => x && x.pha_binh_canh)?.pha_binh_canh;
      itemLines(b, ctx, itemsBy(ctx, (it) => { const x = pbOf(it); return x && (x.canh_gioi === nv.canhGioi || x.canh_gioi === cg1); }), (it) => 'phá ' + Math.round((pbOf(it).phan || 0) * 100) + '% bình cảnh ' + ((R.CANH_GIOI || [])[pbOf(it).canh_gioi]?.ten || ''));
      b.append(el('div', S.sub, 'Chỉ hiện đan đúng cảnh giới hiện tại và cảnh giới kế (đan phá bình cảnh nào dùng cho cảnh giới đó, theo dữ liệu game).'));
    }, bc > 0 ? 'do' : null));
    // 3. Sẹo đột phá thất bại
    a.append(fold('seo', '🩹 Sẹo do đột phá thất bại', 'Đan chữa sẹo, đỡ hại lần đột phá sau', (b) => {
      b.append(el('div', S.sub, 'Đột phá thất bại có thể để lại sẹo. Dữ liệu game có các đan chữa sẹo dưới đây.'));
      itemLines(b, ctx, itemsBy(ctx, (it, d) => d.includes('heal_breakthrough_scar') && (it.canh_gioi ?? 0) <= cg1), (it) => 'dùng từ ' + ((R.CANH_GIOI || [])[it.canh_gioi ?? 0]?.ten || ''));
    }));
    // 4. Kinh mạch tắc / tổn
    const km = nv.kinhMach || {}; const tac = (km.trangThai || []).filter((x) => x === 'tac').length;
    a.append(fold('km', '🌀 Kinh mạch tắc, tổn' + (tac ? ': ' + tac + ' ô tắc' : ''), 'Đả thông ô tắc, chữa ô tổn', (b) => {
      b.append(giaiThich('Theo game: ô tắc dùng đan đả thông (chọn ô ở màn Kinh mạch); ô tổn phải chữa thành ô tắc trước rồi mới đả thông. Mỗi đan chỉ với tới một số vùng, đan phẩm cao với xa hơn.'));
      const reach = (it, k) => (it.dung || []).find((x) => x && x[k] !== undefined)?.[k];
      b.append(nhomT('Đả thông ô tắc')); itemLines(b, ctx, itemsBy(ctx, (it) => reach(it, 'unlock_cell') !== undefined && (it.canh_gioi ?? 0) <= cg1), (it) => 'với tới vùng bậc ' + reach(it, 'unlock_cell'));
      b.append(nhomT('Chữa ô tổn')); itemLines(b, ctx, itemsBy(ctx, (it) => reach(it, 'heal_cell') !== undefined && (it.canh_gioi ?? 0) <= cg1), (it) => 'với tới vùng bậc ' + reach(it, 'heal_cell'));
      b.append(el('div', S.sub, 'Chỉ hiện đan dùng được tới cảnh giới kế của bạn.'));
    }, tac ? 'vang' : null));
    // 5. Chướng
    const khoa = [];
    if (!ownSect(ctx)) khoa.push(['🏯 Tông môn', 'Bái nhập tông môn khi tông mở tuyển đồ đệ (để ý tin tuyển đồ của các tông), hoặc được người tiến cử. Có tông môn thì có chỗ bế quan, việc tông giao, công tích để lên chức.']);
    if (!ownDongPhu(ctx)) khoa.push(['🏠 Động phủ', 'Mua hoặc lập động phủ ở nơi yên tĩnh, linh khí tốt để bế quan, trồng linh dược, đặt trận bàn.']);
    if (!ownPet(ctx)) khoa.push(['🐾 Ngự linh', 'Thu phục linh thú gặp trên đường hoặc ấp trứng thú, rồi đeo vào ô linh thú (bảng Ngự linh của game, phím P).']);
    if (!nv.natal) khoa.push(['⚔ Pháp bảo bản mệnh', 'Luyện hóa một pháp khí thành pháp bảo bản mệnh để nó lớn dần theo bạn.']);
    if (khoa.length) a.append(fold('khoa', '🔒 Chưa mở khóa (' + khoa.length + ')', khoa.map((x) => x[0].replace(/^\S+\s/, '')).join(' · '), (b) => { for (const [t, x] of khoa) b.append(el('div', S.txt, t + ': ' + x)); b.append(el('div', S.sub, 'Mở khóa xong thì mục tương ứng tự hiện trong mod.')); }));
    a.append(fold('chuong', '🪷 Chướng (tâm cảnh)', nv.obstacle ? 'Đang gặp chướng' : 'Đã gặp ' + (nv.obstaclesSeen || []).length + ' loại chướng', (b) => {
      const ci = nv.obstacle ? chuongInfo() : null;   // 4.4: cách phá lấy đúng lời của game (Tra cứu)
      if (ci) { b.append(el('div', S.txt + ';font-weight:700;color:#8a5a00', '🪷 Đang mang ' + ci.ten)); if (ci.cach) b.append(el('div', S.txt, '👉 Cách phá: ' + ci.cach)); if (ci.chung) b.append(el('div', S.sub, ci.chung)); }
      else b.append(el('div', S.txt, nv.obstacle ? 'Bạn đang có một chướng chưa phá. Phá được thì ngộ ra đạo, mở thêm lợi ích (game báo "Phá …, ngộ được …").' : 'Hiện không có chướng.'));
      if (!ci) b.append(el('div', S.sub, 'Chướng được phá qua sự kiện, cơ duyên trong game.'));
    }, nv.obstacle ? 'vang' : null));
  }

/*@HET du_doan*/
/*@KHOI tu_dong v1*/
  // ═════ TỰ ĐỘNG: SĂN YÊU và CHỌN LẠI TƯ CHẤT ═════
  // Chỉ bấm hộ bằng đúng các nút game mở cho mod (huntTargets, huntRisk, targetedHunt, choose, duKienTran, tocChienTran, xongTran, closeEncounter, travelTo).
  // Không đổi chỉ số, không thêm bớt đồ, không đổi luật nên không khóa Tỉ thí.
  const mucTen = (lv) => MUC_TEN[lv] || (lv && lv !== 'unknown' ? 'mức ' + lv : 'không rõ sức');   /* tm3-1845: game có mức ngoài 4 màu → trước hiện 'undefined' */
  const MUC_TEN = { an_toan: 'Xanh · an toàn', ngang_suc: 'Vàng · ngang sức', hiem: 'Đỏ · nguy hiểm', tu_dia: 'Tím · tử địa' };
  const MUC_MAU = { an_toan: '#3d8a4a', ngang_suc: '#c9a032', hiem: '#c4472c', tu_dia: '#6a1b7a' };
  const MUC_BAC = { an_toan: 0, ngang_suc: 1, hiem: 2, tu_dia: 3 };
  const lock = (text, why) => { const r = el('div', 'display:flex;gap:6px;align-items:flex-start;padding:6px 8px;border:1px dashed var(--vien-muc);border-radius:6px;color:var(--muc-nhat);' + F(13)); r.append(el('span', 'flex:0 0 auto', '🔒'), el('span', 'flex:1;min-width:0;line-height:1.4', text + (why ? ': ' + why : ''))); r.setAttribute('data-tip', 'Phần này đang khóa vì chưa đủ điều kiện' + (why ? ': ' + why : '') + '. Đủ điều kiện thì tự mở.'); return r; };
  const regionLevel = (ctx, slot) => safe(() => { const d = C('encounter/do_hiem'); return d.mucHiem(d.shownChenh(ctx, ctx.run, slot))?.id; }, null);
  const G = () => TT.game;
  const yen = (f, d = null) => { try { return f(); } catch (e) { return d; } };   /* 4.6.3: lỗi vặt không ghi sổ lỗi */
  let DM_MOD; const daMo = (slot) => { if (DM_MOD === undefined) DM_MOD = safe(() => Object.values(TT.core || {}).find((m) => m && typeof m.slotDaMo === 'function'), null) || null; return DM_MOD ? !!yen(() => DM_MOD.slotDaMo(TT.game.state, slot), true) : true; };
  const TU_DANH = { enabled: true, autoEndTurn: true, usePills: false, useTalismans: false, skillPriority: [] };   /* 4.6.2: mặc định giống ⚡ Tự của game */
  let TD_MOD; const tuDanhMod = () => { if (TD_MOD === undefined) TD_MOD = safe(() => Object.values(TT.core || {}).find((m) => m && typeof m.nextAutomatedAction === 'function'), null) || null; return TD_MOD; };
  /* 4.6: đan chữa thương trong túi. tm3: chọn đúng như nút "Chữa" của game (core/character/heal_item.pickHealItem: lọc đan quá yếu theo cảnh giới + độ khó, kháng đan, món khóa để sau cùng);
     anDan 'nho' = rẻ nhất mà chữa đủ, 'lon' = mạnh nhất. Không có hàm game thì dùng cách cũ. */
  const danHoi = (nv) => safe(() => { const its = ctxNow().content.items; const P = khoHam('character/heal_item', 'pickHealItem');
    if (P) { const r = P(nv, its, CFG.san.anDan === 'lon' ? 'strongest' : 'cheapest', (runNow() || {}).flags || {}); if (!r || !r.id) return null; const it = its.get(r.id); return { id: r.id, ten: (it && it.ten) || r.id, pc: Number(it && it.pham_cap) || 1, heal: r.heal }; }
    const L = [];
    for (const id of Object.keys(nv.tuiDo || {})) { if (!(nv.tuiDo[id] > 0)) continue; const it = its.get(id); const d = it && it.dung;
      const hl = Array.isArray(d) ? d.find((e) => e && typeof e.heal === 'number') : null; if (!it || !hl) continue;   /* 4.6.1: như game — món nào chữa thương cũng ăn */
      const pc = Number(it.pham_cap) || 1; if (it.canh_gioi !== undefined && nv.canhGioi > it.canh_gioi + 2) continue; L.push({ id, ten: it.ten, pc, heal: hl.heal }); }
    L.sort((a, b) => CFG.san.anDan === 'lon' ? b.pc - a.pc || b.heal - a.heal : a.pc - b.pc || a.heal - b.heal); return L[0] || null; }, null);
  /* tm3 (Huy 2026-12-08): TỰ TÌM ĐAN CHỮA THƯƠNG / HỒI KHÍ HUYẾT. Theo đúng luật game:
     - đan chữa thương = món có dung[].heal (core/character/heal_item.healOf), chọn như nút "Chữa" của game (pickHealItem: rẻ nhất đủ chữa / mạnh nhất);
     - dùng được không: kernel/effects.healTooWeak (cảnh giới > cấp đan + 2 + độ nới theo độ khó) và itemUseBlockReason (kháng đan, luật đường tu…);
     - đan hồi khí huyết = đan dùng trong trận (tran.khi_huyet, không kèm bộc phát / chiêu / khống chế / bỏ chạy), hồi theo % khí huyết tối đa, có trần theo cảnh giới của đan.
     Mod KHÔNG tự mua (mua là mất tiền, không hoàn lại): chỉ chỉ chỗ mua / nhặt, viền món trong cửa hàng, báo khi sắp hết. */
  let DAN_H = null; const danHam = () => { if (DAN_H && DAN_H.healOf) return DAN_H; DAN_H = { healOf: khoHam('character/heal_item', 'healOf'), pick: khoHam('character/heal_item', 'pickHealItem'), chan: khoHam('kernel/effects', 'itemUseBlockReason'), yeu: khoHam('kernel/effects', 'healTooWeak') }; return DAN_H; };
  const danHealOf = (it) => { if (!it) return 0; const H = danHam(); if (H.healOf) return Number(safe(() => H.healOf(it), 0)) || 0;
    let n = 0; for (const e of it.dung || []) { if (e && typeof e.thuong_the === 'number') return 0; if (e && typeof e.heal === 'number') n += e.heal; } return n; };
  const danMauOf = (it) => { const t = it && it.tran; return it && t && it.loai === 'dan_duoc' && Number(t.khi_huyet) > 0 && !t.bao_phat && !t.thuong_the && !t.chieu && !t.khong_che && !t.bo_chay && !t.thuan ? Number(t.khi_huyet) : 0; };
  /* lý do KHÔNG dùng được lúc này (null = dùng được) */
  const danLyThuong = (ctx, it) => { const nv = ctx.run.nhanVat; const H = danHam();
    if (H.yeu) { if (safe(() => H.yeu(nv, it), false)) return 'đan lực quá yếu với cảnh giới hiện tại (game không cho đỡ thương)'; }
    else if (it.canh_gioi !== undefined && (nv.canhGioi || 0) > it.canh_gioi + 2) return 'đan lực quá yếu với cảnh giới hiện tại';
    if (H.chan) { const r = safe(() => H.chan(nv, it, ctx.run.flags || {}), null); if (r) return String(r); } return null; };
  const danLyMau = (ctx, it) => { const cg = ctx.run.nhanVat.canhGioi || 0; return it.canh_gioi !== undefined && cg > it.canh_gioi + 2 ? 'đan cảnh giới thấp: lượng hồi bị chặn theo cảnh giới của đan, hồi rất ít' : null; };
  const danTaMau = (x) => 'hồi ~' + num(Math.round(x * 1000) / 10, 1) + '% khí huyết tối đa (trong trận)';
  const danTaThuong = (h) => 'đỡ ' + h + ' bậc thương thế';
  /* đan trong túi */
  function danTui(ctx) { const nv = ctx.run.nhanVat; const ct = ctx.content; const T = { thuong: [], mau: [], nThuong: 0, nMau: 0 };
    for (const [id, n] of Object.entries(nv.tuiDo || {})) { if (!(n > 0)) continue; const it = ct.items.get(id); if (!it) continue;
      const h = danHealOf(it); if (h > 0) { const ly = danLyThuong(ctx, it); T.thuong.push({ id, it, n, heal: h, ly }); if (!ly) T.nThuong += n; }
      const m = danMauOf(it); if (m > 0) { const ly = danLyMau(ctx, it); T.mau.push({ id, it, n, mau: m, ly }); if (!ly) T.nMau += n; } }
    const xep = (a, b) => (!!a.ly - !!b.ly) || ((b.heal || b.mau) - (a.heal || a.mau)) || ((a.it.gia || 0) - (b.it.gia || 0)); T.thuong.sort(xep); T.mau.sort(xep);
    T.chon = safe(() => { const P = danHam().pick; return P && Number(nv.thuongThe) > 0 ? P(nv, ct.items, CFG.san.anDan === 'lon' ? 'strongest' : 'cheapest', ctx.run.flags || {}) : null; }, null); return T; }
  /* mọi đan dùng được ở cảnh giới này (để biết nên tìm gì), nhớ theo kiếp + cảnh giới */
  const DANV = { k: '', ds: null, ng: new Map() };
  function danUngVien(ctx) { const nv = ctx.run.nhanVat; const k = seedKey() + '|' + (nv.canhGioi || 0) + '|' + (nv.tieuCanhGioi || 0); if (DANV.k === k && DANV.ds) return DANV.ds;
    const ds = { thuong: [], mau: [] };
    for (const it of ctx.content.items.values()) { if (!it || !it.id) continue; const h = danHealOf(it); const m = h > 0 ? 0 : danMauOf(it); if (!(h > 0) && !(m > 0)) continue;
      if (h > 0 && !danLyThuong(ctx, it)) ds.thuong.push({ id: it.id, it, heal: h }); else if (m > 0 && !danLyMau(ctx, it)) ds.mau.push({ id: it.id, it, mau: m }); }
    const gia = (x) => (typeof x.it.gia === 'number' ? x.it.gia : 1e12); ds.thuong.sort((a, b) => b.heal - a.heal || gia(a) - gia(b)); ds.mau.sort((a, b) => b.mau - a.mau || gia(a) - gia(b));
    DANV.k = k; DANV.ds = ds; DANV.ng = new Map(); return ds; }
  /* chỗ kiếm: cửa hàng mod đã thấy (đã mở trong kiếp này) + lời "nghe nói" của game (world/lookup.itemSources: tiệm gần, quái hay mang, chỗ mọc…) */
  function danNguon(ctx, id, max) { const out = []; const sg = safe(() => shopGia(id), null); if (sg) out.push('Đã thấy bán: ' + sg.ten + ' · ' + num(sg.gia) + ' ' + sg.dv);
    const kk = id + '|' + (ctx.run.viTri || '') + '|' + Math.floor(ctx.run.nam || 0); if (!DANV.ng.has(kk)) { const f = khoHam('world/lookup', 'itemSources'); DANV.ng.set(kk, f ? (safe(() => f(ctx, id), []) || []).map((x) => String((x && x.text) || '')).filter((t) => t && !/^Chưa ai nghe nói/.test(t)) : []); }
    for (const t of DANV.ng.get(kk)) { if (out.length >= (max || 3)) break; out.push(t); } return out; }
  /* gợi ý ngắn 1 dòng cho thông báo / lý do dừng: ưu tiên món đã thấy bán, rẻ mà chữa đủ */
  function danGoiY(ctx, loai) { const V = danUngVien(ctx)[loai] || []; const thg = Number(ctx.run.nhanVat.thuongThe) || 1;
    const co = V.map((x) => ({ x, sg: safe(() => shopGia(x.id), null) })).filter((y) => y.sg); const du = co.filter((y) => loai !== 'thuong' || y.x.heal >= thg).sort((a, b) => a.sg.gia - b.sg.gia);
    const y = du[0] || co[0]; if (y) return 'Mua ' + y.x.it.ten + ' ở ' + y.sg.ten + ' (' + num(y.sg.gia) + ' ' + y.sg.dv + ').';
    const x = V.find((z) => loai !== 'thuong' || z.heal >= thg) || V[0]; if (!x) return 'Chưa thấy đan nào hợp cảnh giới.'; const n = danNguon(ctx, x.id, 1);
    return 'Nên tìm ' + x.it.ten + (n.length ? ': ' + n[0] : '') + ' (xem Túi đồ → 💊 của Hộ đạo).'; }
  /* báo khi bị thương mà hết đan, hoặc số viên dùng được dưới ngưỡng */
  function danBao(ctx) { if (CFG.dan.canhBao === false) return; const nv = ctx.run.nhanVat; const T = danTui(ctx); const min = Math.max(0, Math.floor(Number(CFG.dan.min) || 0)); const thg = Number(nv.thuongThe) || 0; const o = { open: ['tim', 'tui'] };
    if (thg > 0 && !T.nThuong) notify('tho', 'dan|thuong', 'Bị thương mà túi không có đan chữa dùng được', danGoiY(ctx, 'thuong'), Object.assign(o, { st: 'h' + thg }));
    else if (min && T.nThuong < min) notify('tho', 'dan|it', 'Sắp hết đan chữa thương', 'Còn ' + T.nThuong + ' viên dùng được (ngưỡng ' + min + '). ' + danGoiY(ctx, 'thuong'), Object.assign(o, { lv: 'vang', st: 'n' + T.nThuong }));
    if (CFG.dan.tranDung && min && T.nMau < min) notify('tho', 'dan|mau', 'Sắp hết đan hồi khí huyết', 'Còn ' + T.nMau + ' viên dùng được trong trận (ngưỡng ' + min + '). ' + danGoiY(ctx, 'mau'), Object.assign(o, { lv: 'vang', st: 'm' + T.nMau })); }
  /* Tự Săn: có cho dùng đan trong trận không (mặc định tắt như trước). Chỉ đan hồi khí huyết / linh lực, không bộc phát. */
  const tuDanhCfg = () => (CFG.dan && CFG.dan.tranDung ? Object.assign({}, TU_DANH, { usePills: true, pillRules: { healBelow: 0.45, spiritBelow: 0.3, maxGrade: 0, burstOn: 'never' } }) : TU_DANH);
  /* tm3-1800 (Huy): TỰ MUA ĐAN khi đang mở một tiệm bán bằng linh thạch (màn mua bán của game đang mở). Mặc định TẮT (CFG.dan.tuMua). Mua không hoàn lại nên có trần:
     giữ đủ CFG.dan.giu viên chữa thương (và viên hồi khí huyết nếu Tự Săn được dùng đan), giữ lại ≥ CFG.dan.giuLT linh thạch, tối đa CFG.dan.namLT linh thạch mỗi năm,
     chừa tiền cho các món build mục tiêu bán ở chính tiệm này (CFG.dan.chuaBuild). Chọn đan dùng được ở cảnh giới này, hiệu quả trên giá cao nhất. Mỗi lần mua ghi Nhật ký + Tin. */
  const DMUA = { t: 0, k: '' };
  function danTuMua() { if (!CFG.dan.tuMua) return; if (!document.querySelector('.ui-trade')) return; const r = runNow(); if (!r || r.tran || r.bienCo || r.truyDuoi || r.ketThuc) return;
    if (Date.now() - DMUA.t < 2000) return; const g = G(); if (typeof g.shopBuy !== 'function') return; const sv = safe(() => g.shopView(), null); if (!sv || !Array.isArray(sv.offers) || sv.currency !== 'linh_thach') return;
    const ctx = ctxNow(); if (!ctx) return; const ct = ctx.content; const nam = Math.floor(r.nam || 0);
    let C2 = CFG.dan.chi; if (!C2 || C2.seed !== seedKey() || C2.nam !== nam) C2 = CFG.dan.chi = { seed: seedKey(), nam, lt: 0 };
    const T = danTui(ctx); const giu = Math.max(0, Math.floor(Number(CFG.dan.giu) || 0)); const can = { thuong: Math.max(0, giu - T.nThuong), mau: CFG.dan.tranDung ? Math.max(0, giu - T.nMau) : 0 };
    if (!can.thuong && !can.mau) return;
    const cb = MUA.combo && MUA.combo.key === safe(comboKhoa, null) && MUA.combo.dv === 'linh thạch' ? (Number(MUA.combo.tong) || 0) : 0;
    const ngan = () => { const vi = Number((safe(() => g.shopView(), null) || sv).wallet) || 0; return Math.min(vi - Math.max(0, Number(CFG.dan.giuLT) || 0) - (CFG.dan.chuaBuild !== false ? cb : 0), Math.max(0, Number(CFG.dan.namLT) || 0) - C2.lt); };
    for (const loai of ['thuong', 'mau']) { let con = can[loai]; if (!con) continue;
      const L = sv.offers.filter((o) => o && !o.lockedReason && (o.stock === undefined || o.stock > 0) && o.unitPrice > 0).map((o) => { const it = ct.items.get(o.itemId); if (!it) return null; const v = loai === 'thuong' ? danHealOf(it) : (danHealOf(it) > 0 ? 0 : danMauOf(it)); if (!(v > 0)) return null; const ly = loai === 'thuong' ? danLyThuong(ctx, it) : danLyMau(ctx, it); return ly ? null : { o, it, v, hq: v / o.unitPrice }; }).filter(Boolean)
        .sort((a, b) => b.hq - a.hq || a.o.unitPrice - b.o.unitPrice);
      for (const x of L) { let mua = 0, chi = 0; while (con > 0) { if (ngan() < x.o.unitPrice) break; const truoc = (runNow().nhanVat.tuiDo || {})[x.o.itemId] || 0; const vt = Number(safe(() => g.shopView().wallet, 0)) || 0;
          const e = safe(() => g.shopBuy(x.o.index, 1), 'loi'); const sau = (runNow().nhanVat.tuiDo || {})[x.o.itemId] || 0; const vs = Number(safe(() => g.shopView().wallet, 0)) || 0;
          if (sau <= truoc) { if (typeof e === 'string' && e) CFG.dan.loi = e; break; } const d = sau - truoc; mua += d; con -= d; const tien = Math.max(0, vt - vs) || x.o.unitPrice; chi += tien; C2.lt += tien; }
        if (mua) { const tin = 'Tự mua ' + mua + ' viên ' + (x.it.ten || x.o.itemId) + ' (' + num(chi) + ' linh thạch) ở ' + (sv.title || 'tiệm'); act(tin); safe(() => feed('💊 ' + tin + ' · năm nay đã chi ' + num(C2.lt) + '/' + num(Number(CFG.dan.namLT) || 0))); toast('💊 ' + tin); }
        if (!con || ngan() <= 0) break; } }
    DMUA.t = Date.now(); saveCfg(); }
  safe(() => setInterval(() => safe(danTuMua), 2500));
  /* cửa hàng: viền cam món đan chữa thương / hồi khí huyết dùng được + dòng tóm tắt + lời giải thích khi chạm 1 ô */
  function danCss() { if (document.getElementById('htt-dan-css')) return; const st = document.createElement('style'); st.id = 'htt-dan-css';
    st.textContent = '[data-htt-dan]{box-shadow:inset 0 0 0 3px #c05621 !important}[data-htt-dan]::before{content:attr(data-htt-dan);position:absolute;bottom:1px;left:1px;font-size:10px;line-height:13px;padding:0 3px;border-radius:3px;background:#c05621;color:#fff;z-index:6;pointer-events:none;font-weight:700}'; document.head.append(st); }
  function danQuet(TRm) { for (const e of document.querySelectorAll('[data-htt-dan]')) e.removeAttribute('data-htt-dan');
    const xoaThem = () => { for (const c of document.querySelectorAll('[data-htt-danchip],[data-htt-dly]')) c.remove(); };
    if (CFG.dan.vien === false) { xoaThem(); return; } const ctx = ctxNow(); if (!ctx) return; danCss(); const ct = ctx.content;
    const sv = safe(() => G().shopView(), null); safe(() => shopNho(sv)); const offers = new Map(((sv && sv.offers) || []).map((x) => [x.itemId, x])); const ok = offers.size ? new Set(offers.keys()) : null;
    const T = danTui(ctx); const dv = sv && sv.currency === 'cong_hien' ? 'CH' : 'LT';
    for (const m of TRm) { if (m.kieu !== 'mua') { for (const c of m.d.querySelectorAll('[data-htt-danchip],[data-htt-dly]')) c.remove(); continue; }
      const moTa = new Map(); const thay = [];
      for (const o of m.tiles) { const id = tileId(o, ok); const it = id && ct.items.get(id); if (!it) continue; const h = danHealOf(it); const mm = h > 0 ? 0 : danMauOf(it); if (!(h > 0) && !(mm > 0)) continue;
        const ly = h > 0 ? danLyThuong(ctx, it) : danLyMau(ctx, it); const of = offers.get(id); const co = (ctx.run.nhanVat.tuiDo || {})[id] || 0;
        const t = (h > 0 ? '💊 Đan chữa thương: ' + danTaThuong(h) : '❤ Đan hồi khí huyết: ' + danTaMau(mm)) + (ly ? '\n✗ Không đáng mua: ' + ly : '\n✓ Dùng được ở cảnh giới này') + (of && of.unitPrice !== undefined ? ' · giá ' + num(of.unitPrice) + ' ' + dv : '') + (co ? ' · trong túi đang có ' + co : '')
          + (h > 0 && !ly && Number(ctx.run.nhanVat.thuongThe) > h ? '\n(đang thương mức ' + ctx.run.nhanVat.thuongThe + ': một viên chưa lành hẳn)' : '') + (mm > 0 && !CFG.dan.tranDung ? '\nLưu ý: Tự Săn của Hộ đạo đang tắt dùng đan trong trận (bật ở Túi đồ → 💊).' : '');
        moTa.set(id, { t, c: ly ? '#7a6a4a' : '#c05621' }); if (ly) continue;
        danVien(o, 'data-htt-dan', h > 0 ? '💊' + h : '❤' + Math.round(mm * 100) + '%', t); thay.push((h > 0 ? '💊 ' : '❤ ') + it.ten + (of && of.unitPrice !== undefined ? ' ' + num(of.unitPrice) : '')); }
      const loc = m.d.querySelector('.ui-trade-filters'); let chip = m.d.querySelector('[data-htt-danchip]');
      if (loc) { if (!chip) { chip = el('div', 'flex:1 1 100%;width:100%;font-size:12px;line-height:1.35;color:#9c4215;padding:2px 2px 0;white-space:pre-line;overflow-wrap:anywhere'); chip.setAttribute('data-htt-danchip', '1'); loc.append(chip); }
        const tx = thay.length ? '💊 ' + thay.length + ' đan dùng được · túi ' + T.nThuong + ' thương' + (T.mau.length ? ', ' + T.nMau + ' máu' : '') : ''; chip.style.display = tx ? '' : 'none'; if (chip.textContent !== tx) chip.textContent = tx; }   /* tm3-2115: gọn 1 dòng, tiệm không bán đan dùng được thì ẩn */
      const sel = m.d.querySelector('.ui-item-tile[aria-pressed="true"]'); const info = m.d.querySelector('.ui-trade-detail-info'); const x0 = sel && info ? moTa.get(tileId(sel, ok)) : null;
      const cu = m.d.querySelector('[data-htt-dly]'); if (cu && (!x0 || cu.textContent !== x0.t || cu.parentElement !== info)) cu.remove();
      if (x0 && !m.d.querySelector('[data-htt-dly]')) { const d = el('div', 'white-space:pre-line;margin-top:6px;padding:6px 8px;border-radius:6px;border:1px solid ' + x0.c + ';color:' + x0.c + ';font-size:12.5px;line-height:1.4', x0.t); d.setAttribute('data-htt-dly', '1'); info.append(d); } } }
  safe(() => { window.__HTT_DAN = () => { const ctx = ctxNow(); if (!ctx) return 'chưa vào kiếp'; const H = danHam(); const T = danTui(ctx); const V = danUngVien(ctx);
    return { ham: Object.fromEntries(Object.entries(H).map(([k, v]) => [k, !!v])), thuongThe: ctx.run.nhanVat.thuongThe, chon: T.chon, tui: T.thuong.map((x) => x.it.ten + '×' + x.n + (x.ly ? ' ✗ ' + x.ly : '')), tuiMau: T.mau.map((x) => x.it.ten + '×' + x.n + (x.ly ? ' ✗ ' + x.ly : '')), nenTim: V.thuong.slice(0, 6).map((x) => x.it.ten + ' (+' + x.heal + ')'), nenTimMau: V.mau.slice(0, 4).map((x) => x.it.ten), cfg: CFG.dan }; }; });
  const AUTO = { on: false, timer: null, n: 0, log: [], why: '', hunting: false, tired: {}, startYear: 0, lastSlot: null, base: null, origin: null, st: null, vayOk: false };
  // Lựa chọn sự kiện có thể trừ khí vận (đánh linh thú hiền…): đọc thẳng hiệu ứng trong dữ liệu sự kiện của game
  let KV_BAD = null;
  const buildKvBad = (cx) => { const out = []; const seen = new WeakSet(); let n = 0;
    const hasNeg = (eff) => JSON.stringify(eff || '').match(/"khi_van":\s*-/);
    const walk = (o, d) => { if (!o || typeof o !== 'object' || d > 9 || seen.has(o) || n > 400000) return; seen.add(o); n++;
      if (o instanceof Map) { for (const v of o.values()) walk(v, d + 1); return; }
      if (typeof o.text === 'string' && Array.isArray(o.effects) && hasNeg(o.effects)) { const src = o.text.replace(/[.*+?^$()|[\]\\]/g, '\\$&').replace(/\\?\{[^}]*\\?\}/g, '.+'); out.push(new RegExp('^' + src + '$')); }
      for (const v of Array.isArray(o) ? o : Object.values(o)) walk(v, d + 1); };
    safe(() => walk(cx.content, 0)); return out; };
  const kvBad = (cx, text) => { if (!KV_BAD) KV_BAD = buildKvBad(cx); const t = String(text || '').replace(/[\ue000-\uf8ff]/g, '').trim(); return KV_BAD.some((r) => r.test(t)); };
  const laHac = (ten) => /(^|\s)hạc(\s|$)/i.test(String(ten || ''));
  const XU_TEN = { hoi: 'Hỏi tôi', tha: 'Tha mạng', ket_lieu: 'Kết liễu', phe: 'Phế tu vi', suu_hon: 'Sưu hồn' };
  // Cấp quái: theo con đầu ±1 (mặc định), tự chọn khoảng cảnh giới, hoặc không giới hạn
  const capOk = (cg) => { if (cg === null || cg === undefined) return true; const m = CFG.san.capMode;
    if (m === 'tat') return true;
    if (m === 'tay') { const a = Number(CFG.san.capTu ?? 0); const b = Number(CFG.san.capDen ?? 99); return cg >= Math.min(a, b) && cg <= Math.max(a, b); }
    if (m === 'san') { const me = safe(() => Number(runNow().nhanVat.canhGioi), null); return me === null || cg >= me - 1; }   /* 4.6.1: không đánh quái yếu hơn quá 1 đại cảnh */
    if (m === 'toi') { const me = safe(() => Number(runNow().nhanVat.canhGioi), null); return me === null || Math.abs(cg - me) <= 1; }
    return true; };
  const capText = () => { const m = CFG.san.capMode; if (m === 'tat') return 'không giới hạn';
    if (m === 'tay') { const a = Number(CFG.san.capTu ?? 0); const b = Number(CFG.san.capDen ?? 0); return realmName(Math.min(a, b), 0).replace(/ Sơ kỳ$/, '') + ' → ' + realmName(Math.max(a, b), 0).replace(/ Sơ kỳ$/, ''); }
    return m === 'san' ? 'không yếu hơn quá 1 đại cảnh' : m === 'toi' ? 'quanh cảnh giới tôi ±1' : 'không giới hạn'; };
  // Bộ đếm: cộng dồn từng nhịp lúc mod đang săn (việc bạn tự làm lúc mod nghỉ không tính)
  /* tm3 (Huy): bộ đếm riêng cho từng chế độ (AUTO.stM.san / tong / cd), xóa khi bấm Chạy lượt mới. tlr0 = số mod Điều Chỉnh Thu Hoạch đã cộng thêm lúc bắt đầu */
  const tlrThem = () => { const t = globalThis.__TLR_THEM; return t && typeof t === 'object' ? { lt: Number(t.lt) || 0, ch: Number(t.ch) || 0, tv: Number(t.tv) || 0 } : null; };
  const newStat = () => ({ thang: 0, thua: 0, chay: 0, dichChay: 0, xuTri: 0, lan: 0, tuVi: 0, lt: 0, ch: 0, viec: 0, nam: 0, ms: 0, duoc: {}, mat: {}, last: null, t0: Date.now(), tlr0: tlrThem() });
  const bagOf = (nv) => { const o = {}; for (const src of [nv.tuiDo, nv.choCat]) for (const [k, n] of Object.entries(src || {})) o[k] = (o[k] || 0) + Math.floor(Number(n) || 0); return o; };
  function trackStat() { const r = runNow(); const S2 = AUTO.st; if (!r || !S2) return; const nv = r.nhanVat;
    const now = { vn: (r.viecNhan || []).map((x) => x && x.id).filter(Boolean), tv: Number(nv.tuVi) || 0, lt: Number(nv.linhThach) || 0, ch: Number(nv.congHien) || 0, nam: Number(r.nam) || 0, t: Date.now(), bag: bagOf(nv), cs: { ...(nv.chiSo || {}), tho: Number(nv.tuoi) || 0, thuong_the: Number(nv.thuongThe) || 0 } }; const L = S2.last;
    if (L && L.cs) { S2.cs = S2.cs || {}; for (const k of Object.keys(now.cs)) { const d = (Number(now.cs[k]) || 0) - (Number(L.cs[k]) || 0); if (d && k !== 'tho') S2.cs[k] = (S2.cs[k] || 0) + d; }
      const dk = (Number(now.cs.khi_van) || 0) - (Number(L.cs.khi_van) || 0); if (dk < 0 && AUTO.on && CFG.san.dungKhiVan !== false && !(AUTO.bypass || {}).dungKhiVan) { S2.last = now; autoStop('Khí vận bị trừ ' + num(-dk) + ' (theo cài đặt "Khí vận giảm thì dừng").', false, 'dungKhiVan'); return; } }
    if (L && Array.isArray(L.vn)) { const conV = new Set(now.vn); for (const id of L.vn) if (!conV.has(id)) S2.viec = (S2.viec || 0) + 1; }   /* tm3-1915: trước không ai đếm → luôn 0 */
    if (L) { if (now.tv > L.tv) S2.tuVi += now.tv - L.tv; S2.lt += now.lt - L.lt; S2.ch = (S2.ch || 0) + (now.ch - (L.ch ?? now.ch)); if (now.nam > L.nam) S2.nam += now.nam - L.nam; S2.ms += Math.min(5000, now.t - L.t);
      for (const k of new Set([...Object.keys(now.bag), ...Object.keys(L.bag)])) { const d = (now.bag[k] || 0) - (L.bag[k] || 0); if (d > 0) { S2.duoc[k] = (S2.duoc[k] || 0) + d; const ng = AUTO.nguon || 'Đường đi, sự kiện'; S2.nguon = S2.nguon || {}; const m0 = S2.nguon[ng] = S2.nguon[ng] || {}; m0[k] = (m0[k] || 0) + d; } else if (d < 0) S2.mat[k] = (S2.mat[k] || 0) - d; } }
    if (L && AUTO.nguon && Object.keys(now.bag).some((k) => (now.bag[k] || 0) > (L.bag[k] || 0))) AUTO.nguon = null;
    S2.last = now; }
  const TEN_MODE = { san: 'Tự săn', tong: 'Tự tông vụ', cd: 'Tự cơ duyên' };
  function statFill(box, ctx, full, mode) { const s2 = (AUTO.stM || {})[mode]; box.replaceChildren(); if (!s2) { box.append(el('div', S.sub, 'Chưa chạy ' + (TEN_MODE[mode] || '') + ' lượt nào kể từ lúc tải game.')); return; }
    const dang = AUTO.on && AUTO.mode === mode; const nam = s2.nam || 0; const r1 = (v) => nam >= 0.05 ? ' (' + (v / nam >= 0 ? '+' : '') + num(Math.round(v / nam)) + '/năm)' : '';
    const g3 = el('div', 'display:flex;flex-wrap:wrap;gap:2px 12px;align-items:baseline');
    const o = (k, v, tip) => { const c = el('span', 'white-space:nowrap;' + F(12.5)); c.append(el('b', 'color:var(--muc);' + F(13.5), String(v)), document.createTextNode(' ' + k)); if (tip) c.setAttribute('data-tip', tip); g3.append(c); };
    const ss = (v) => (v >= 0 ? '+' : '') + num(Math.round(v));
    o('linh thạch' + r1(s2.lt), ss(s2.lt), 'Chênh lệch linh thạch trong lượt: nhặt, thưởng, bán được trừ đi phần ném khi bỏ chạy / tiêu.');
    o('cống hiến' + r1(s2.ch || 0), ss(s2.ch || 0), 'Chênh lệch cống hiến tông môn trong lượt (thưởng việc, nộp đồ trừ đi phần đổi đồ).');
    o('tu vi' + r1(s2.tuVi), '+' + num(Math.round(s2.tuVi)), 'Tu vi tăng thêm. Đúng lúc lên bậc nhỏ game trừ tu vi để lên bậc nên phần đó có thể không tính hết.');
    o('năm game', num(nam, 1));
    o('thắng', s2.thang); o('thua', s2.thua); o('bỏ chạy', s2.chay);
    if (mode === 'tong' && AUTO.tm && dang) o('việc đã nhận', (AUTO.tm.n || 0) + ' + ' + (AUTO.tm.tt || 0) + ' thường trực'); else if (mode !== 'san') o('việc xong', s2.viec || 0);
    box.append(g3);
    const dem = Object.values(s2.duoc).reduce((x, n) => x + n, 0);
    if (dem) { const ph = {}; for (const [id, n] of Object.entries(s2.duoc)) { const pc = safe(() => ctx.content.items.get(id)?.pham_cap, null); const k = PHAM[pc] ? PHAM[pc] + ' phẩm' : 'Khác'; ph[k] = (ph[k] || 0) + n; }
      box.append(el('div', S.txt, '🎁 Đồ nhặt: ' + dem + ' món · ' + Object.entries(ph).sort((p2, q2) => q2[1] - p2[1]).map(([k, n]) => k + ' ' + n).join(' · '))); }
    { const t0 = s2.tlr0, t1 = tlrThem(); if (t0 && t1) { const d = { lt: t1.lt - t0.lt, ch: t1.ch - t0.ch, tv: t1.tv - t0.tv }; if (d.lt || d.ch || d.tv) box.append(el('div', S.sub, '⚖ Trong đó mod Điều Chỉnh Thu Hoạch cộng thêm: ' + [d.lt ? ss(d.lt) + ' linh thạch' : '', d.ch ? ss(d.ch) + ' cống hiến' : '', d.tv ? ss(d.tv) + ' tu vi' : ''].filter(Boolean).join(', ') + ' (chỉ phần thưởng / rơi đi qua hàm của game; bán, nộp đồ không tính).')); } }
    const list = (m) => Object.entries(m).sort((p2, q2) => q2[1] - p2[1]).slice(0, 10).map(([id, n]) => itemName(ctx, id) + ' ×' + n).join(', ');
    if (full && Object.keys(s2.duoc).length) box.append(el('div', S.txt, '🎁 Nhặt được: ' + list(s2.duoc) + (Object.keys(s2.duoc).length > 10 ? '…' : '')));
    if (full && Object.keys(s2.mat).length) box.append(el('div', S.txt, '📤 Đã ném / dùng / bán: ' + list(s2.mat)));
    if (full && s2.nguon && Object.keys(s2.nguon).length) { box.append(el('div', 'font-weight:700;' + F(12.5), '📦 Đồ rơi theo nguồn')); for (const [ng, m0] of Object.entries(s2.nguon).slice(0, 12)) box.append(el('div', S.txt, '· ' + ng + ': ' + list(m0))); }
    const csd0 = Object.entries(s2.cs || {}).filter(([, v]) => Math.abs(v) >= 0.01).sort((p2, q2) => Math.abs(q2[1]) - Math.abs(p2[1])); const csd = full ? csd0 : csd0.slice(0, 3); if (csd.length) box.append(el('div', S.txt, (full ? '📈 Chỉ số đổi: ' : '📈 ') + csd.map(([k, v]) => (k === 'thuong_the' ? 'Thương thế' : (STAT_TIP[k] || k).split(':')[0]) + ' ' + (v > 0 ? '+' : '') + num(Math.round(v * 100) / 100)).join(' · ')));
    box.append(el('div', S.sub, (dang ? '● Đang chạy · ' : '○ Lượt gần nhất · ') + 'bắt đầu ' + Math.max(0, Math.round((Date.now() - (s2.t0 || Date.now())) / 60000)) + ' phút trước · ' + Math.round(s2.ms / 60000) + ' phút chạy thật' + (s2.xuTri ? ' · xử trí ' + s2.xuTri + ' kẻ bại trận' : '') + (s2.dichChay ? ' · ' + s2.dichChay + ' lần địch bỏ chạy' : '') + ' · bấm Chạy lượt mới là xóa số'));
  }
  const statBox = (ctx, full, mode) => { mode = mode || 'san'; if (!(AUTO.stM || {})[mode] && !full) return null; const box = el('div', 'display:grid;gap:4px;margin-top:4px'); box.dataset.httStat = mode; box.dataset.httFull = full ? '1' : ''; statFill(box, ctx, full, mode); return box; };
  /* cập nhật liên tục các bảng thống kê đang hiện (1,5 giây/lần) */
  setInterval(() => safe(() => { if (document.hidden) return; const bs = document.querySelectorAll('[data-htt-stat]'); if (!bs.length) return; const ctx = ctxNow(); if (!ctx) return; for (const b of bs) safe(() => statFill(b, ctx, !!b.dataset.httFull, b.dataset.httStat)); }), 1500);
  const enemyCg = (ctx, id) => safe(() => ctx.content.enemies.get(id)?.canh_gioi, null);
  // khoảng cách đường đi giữa 2 nơi bất kỳ: dùng hàm đi đường của game, đặt điểm xuất phát giả trên bản sao
  const travelBetween = (ctx, from, to) => { const f = fn('world/travel', 'travelYears'); if (!f || !from) return null; if (from === to) return 0; return safe(() => f({ ...ctx, run: { ...ctx.run, viTri: from } }, to), null); };
  const alog = (t) => { const r = runNow(); AUTO.log.unshift({ t, nam: r ? r.nam : 0 }); if (AUTO.log.length > 80) AUTO.log.pop(); act('săn: ' + t.slice(0, 60)); };
  const autoBadge = () => { if (FAB) FAB.style.boxShadow = AUTO.on ? '0 0 0 2px #3d8a4a,0 0 0 4.5px #f3ead6,0 2px 6px rgba(0,0,0,.45)' : '0 0 0 1.5px #3a2a1c,0 2px 6px rgba(0,0,0,.45)'; };
  function autoStop(why, quiet, key) {
    if (!AUTO.on) { if (/^Đạo hữu bấm Dừng/.test(String(why || '')) && AUTO.choTay) { AUTO.choTay = false; if (CFG.sanDang) { CFG.sanDang = 0; saveCfg(); } } return; } AUTO.on = false; clearTimeout(AUTO.timer);
    { const r0 = runNow(); const tay = !!(r0 && (r0.active || r0.tran || r0.bienCo || r0.truyDuoi)) && !/^(Đạo hữu bấm Dừng|Đã tắt)/.test(String(why || '')) && !['thoMin', 'toiDa', 'tmHet', 'cdHet', 'tmHan', 'tmKet'].includes(key);   /* tm3-1745 (Huy): dừng vì đã đủ số lần / hết việc / cần người quyết thì dừng hẳn, không vào "chờ bạn" rồi tự chạy lại */   /* 4.6.2: việc cần người chơi → xử lý xong tự săn tiếp */
      const n0 = Date.now(); AUTO.tayT = (AUTO.tayT || []).filter((t) => n0 - t < 120000); if (tay) AUTO.tayT.push(n0); AUTO.choTay = tay && AUTO.tayT.length <= 5;
      if (AUTO.choTay) quiet = true; else if (key !== 'trip' && !/^Dừng để mở bản mới/.test(String(why || '')) && CFG.sanDang) { CFG.sanDang = 0; saveCfg(); } } AUTO.why = why || 'Đã dừng.'; AUTO.whyKey = key || null; AUTO.hunting = false; alog('⏹ ' + AUTO.why); autoBadge();
    if (!quiet) { const tenCd = AUTO.mode === 'tong' ? 'Tự tông vụ' : AUTO.mode === 'cd' ? 'Tự cơ duyên' : 'Tự săn'; notify('san', 'san|' + Date.now(), tenCd + ' đã dừng', AUTO.why + ' · năm ' + Math.floor(safe(() => runNow().nam, 0) || 0), { open: ['td', 'san'] }); toast(tenCd + ' dừng: ' + AUTO.why); } safe(autoSync);
  }
  /* Tông vụ: mode 'san' = tự săn (như cũ), 'tong' = tự làm tông vụ; chạy tiếp (tiep) mà không nói mode thì giữ mode cũ (mở lại game: CFG.sanDang 2 = tông vụ) */
  function autoStart(tiep, mode) {
    const r = runNow(); if (!r || r.ketThuc) { toast('Chưa vào kiếp.'); return; }
    if (mode) AUTO.mode = mode; else if (!tiep) AUTO.mode = 'san'; else if (!AUTO.mode) AUTO.mode = CFG.sanDang === 2 ? 'tong' : CFG.sanDang === 3 ? 'cd' : 'san';
    if ((AUTO.mode === 'tong' || AUTO.mode === 'cd') && !tiep) tongReset(r);   /* cd dùng chung AUTO.tm (ngưỡng may rủi) */
    if (AUTO.mode === 'cd' && !tiep) cdReset();
    { const dang = AUTO.mode === 'tong' ? 2 : AUTO.mode === 'cd' ? 3 : 1; if (CFG.sanDang !== dang) { CFG.sanDang = dang; saveCfg(); } }   /* 4.6.1: nhớ đang săn để mở lại game tự chạy tiếp */
    if (r.realmTrip) { AUTO.choTrip = true; toast('Đang ở trong bí cảnh: ra khỏi bí cảnh rồi mod tự săn tiếp.'); return; }
    if (!tiep) { AUTO.bypass = {}; AUTO.skipEnemy = {}; } AUTO.bypass = AUTO.bypass || {}; AUTO.skipEnemy = AUTO.skipEnemy || {}; AUTO.htDone = AUTO.htDone || {}; AUTO.warnFull = false; AUTO.ht = null; AUTO.choTrip = false;
    if (!Object.values(CFG.san.mau).some(Boolean)) { toast('Hãy chọn ít nhất một màu được đánh.'); return; }
    AUTO.on = true; AUTO.n = 0; AUTO.why = ''; AUTO.mayTran = null; if (!tiep || !AUTO.origin) { AUTO.tired = {}; AUTO.origin = r.viTri; } AUTO.startYear = r.nam; AUTO.base = null;   /* 4.6.2: tự săn tiếp giữ nguyên chỗ bắt đầu */
    { AUTO.stM = AUTO.stM || {}; const md = AUTO.mode || 'san'; if (!tiep || !AUTO.stM[md]) AUTO.stM[md] = newStat(); AUTO.st = AUTO.stM[md]; } AUTO.st.last = null;   /* tm3: bấm Chạy = lượt mới, xóa bộ đếm của chế độ đó */ AUTO.st.lan++; safe(trackStat); AUTO.vayOk = !!r.tran?.req?.siegeLock; alog((AUTO.mode === 'tong' ? '▶ Bắt đầu tông vụ. Trận được đánh: ' : AUTO.mode === 'cd' ? '▶ Bắt đầu đi cơ duyên. Trận được đánh: ' : '▶ Bắt đầu săn. Được đánh: ') + Object.keys(CFG.san.mau).filter((k) => CFG.san.mau[k]).map((k) => mucTen(k)).join(', ') + '.'); autoBadge(); autoTick();
  }
  const allowed = (lv) => !!(lv && CFG.san.mau[lv]);
  // Một bước mỗi 0,45 giây: máy yếu vẫn mượt, người chơi bấm Dừng lúc nào cũng được
  function autoTick() {
    if (!AUTO.on) return;
    let wait = 450;
    try { safe(trackStat); wait = autoStep() ?? 450; } catch (e) { note(e); autoStop('Lỗi: ' + (e.message || e)); return; }
    if (AUTO.on) AUTO.timer = setTimeout(autoTick, wait);
  }
  function autoStep() {
    { const p = yen(() => document.querySelector('.hud-man-hoi [role="alertdialog"], [role="alertdialog"].hud-xac-nhan')); if (p) { const b = [...p.querySelectorAll('button')].find((x) => !x.classList.contains('nut-chinh')); if (b) { b.click(); alog('✋ Bảng xác nhận của game: chọn Hủy.'); return 500; } } }   /* 4.6.3: chỉ bấm Hủy */
    const s = TT.state(); const r = s.run; const g = G();
    if (!r || r.ketThuc) return autoStop('Kiếp đã kết thúc.');
    if (r.realmTrip) { AUTO.choTrip = true; return autoStop('Đang ở trong bí cảnh: tự săn tạm nghỉ. Ra khỏi bí cảnh là mod tự săn tiếp.', false, 'trip'); }
    const nv = r.nhanVat; const BY = AUTO.bypass || {};
    // 1. Trận đang diễn ra: chỉ tốc chiến khi game dự đoán THẮNG
    if (r.tran) {
      if (r.tran.ketThuc) { const kq = r.tran.ketThuc; AUTO.nguon = safe(() => (r.tran.dich || []).map((x) => x.ten).filter(Boolean).slice(0, 2).join(', '), null) || AUTO.nguon; AUTO.daDem = true; if (AUTO.st) { if (kq === 'thang') AUTO.st.thang++; else if (kq === 'thua') AUTO.st.thua++; else if (kq === 'enemy_fled') AUTO.st.dichChay++; }
        if (kq === 'thua') alog('💀 Thua trận.'); g.xongTran(); return; }
      if (r.tran.req?.siegeLock && CFG.san.biVay !== 'danh' && !AUTO.vayOk && !BY.biVay) return autoStop('Bị vây khốn, không còn đường lui. Theo cài đặt, mod dừng để đạo hữu tự xử lý.', false, 'biVay');
      const d = g.duKienTran();
      if (!d) return autoStop('Không đọc được dự đoán trận.');
      /* tm3: trận sinh ra từ lựa chọn may rủi mod vừa chọn → đánh luôn, không bỏ chạy (trừ khi thua là tử trận) */
      if (AUTO.mayThu && !AUTO.mayTran) AUTO.mayTran = { id: 'thu', nam: Number(r.nam) || 0 };   /* chỉ để thử: __HTT_TM.thuMay(true) */
      if ((AUTO.mode === 'tong' || AUTO.mode === 'cd' || AUTO.mayThu) && CFG.tm.mayDanh && AUTO.mayTran && d.thang && ((Number(r.nam) || 0) - (AUTO.mayTran.nam || 0)) < 0.25) {   /* tm3 (Huy): chỉ đánh luôn khi game dự đoán thắng; dự đoán thua thì bỏ chạy như thường */ const MT = AUTO.mayTran;
        if (!MT.xet) { MT.xet = true; const B = C('balance/combat'); const tuInj = Number(B.DEATH_INJURY_FROM ?? 2); const thg = Number(nv.thuongThe) || 0;
          const rl = yen(() => (r.tran.dich || []).filter((x) => !x.daNga && !x.chet).map((x) => Number(x.canhGioi) || 0), []) || [];
          const gap = safe(() => C('combat/result').deathByRealmGap(nv.canhGioi, rl), false);
          MT.chet = thg >= tuInj - 1 ? 'đang bị thương (mức ' + thg + '), thua là dễ tử trận' : gap ? 'địch hơn mình từ ' + (B.DEATH_REALM_GAP ?? 2) + ' đại cảnh giới, thua là tử trận' : '';
          if (MT.chet) alog('🎲 Trận từ lựa chọn may rủi nhưng ' + MT.chet + ': theo luật thường (thua thì bỏ chạy).');
          else alog('🎲 Trận từ lựa chọn may rủi, game dự đoán thắng: đánh luôn, không bỏ chạy.'); }
        if (!MT.chet) { if (d.duocTocChien) { alog('⚔ Tốc chiến.'); g.tocChienTran(); return; }
          const AM = tuDanhMod(); if (!AM || typeof g.hanhDongTran !== 'function') return autoStop('Trận từ lựa chọn may rủi: game không cho tốc chiến và không tìm thấy ⚡ Tự của game. Mời đạo hữu tự đánh.');
          if (!r.tran.daGiaoChien) { AUTO.tdN = 0; g.hanhDongTran({ loai: 'giao_chien' }); return 400; }
          if (++AUTO.tdN > 400) return autoStop('Trận kéo quá dài, mời đạo hữu xem.');
          const a = safe(() => AM.nextAutomatedAction(r.tran, ctxNow().content, tuDanhCfg()), null); if (a) safe(() => g.hanhDongTran(a)); return 350; } }
      if (!d.thang) { for (const i of yen(() => (r.tran.dich || []).flatMap((x) => [x.id, x.ma, x.goc, x.enemyId].filter(Boolean)), []) || []) { AUTO.skipEnemy[i] = 1; (AUTO.thuaTD = AUTO.thuaTD || {})[i] = 1; } alog('⚠ Game báo thua trận này: bỏ chạy, gạch con này.'); return autoFlee(); }   /* 4.6.3 */
      { const toiDa = safe(() => r.tran.ta.khiHuyetToiDa, 0); const mm = Number(CFG.san.mauMin ?? 50); if (toiDa && mm > 0 && (d.khiHuyetThapNhat || 0) / toiDa * 100 < mm) { for (const i of yen(() => (r.tran.dich || []).flatMap((x) => [x.id, x.ma, x.goc, x.enemyId].filter(Boolean)), []) || []) { AUTO.skipEnemy[i] = 1; (AUTO.thuaTD = AUTO.thuaTD || {})[i] = 1; }   /* tm3: gạch luôn để không quay lại đánh khi nó đuổi */
        alog('🩸 Game dự đoán thắng nhưng máu tụt dưới ' + mm + '%: rút lui cho an toàn.'); return CFG.san.chay === 'dung' ? autoStop('Trận này máu dự đoán tụt dưới ' + mm + '%.', false, 'mauMin') : autoFlee(); } }
      if (!d.duocTocChien) { const AM = tuDanhMod(); if (AM && typeof g.hanhDongTran === 'function') {   /* 4.6.2: game không cho tốc chiến → dùng ⚡ Tự của game đánh từng lượt */
          if (!r.tran.daGiaoChien) { alog('⚔ Game không cho tốc chiến: giao chiến, tự ra chiêu (⚡ Tự của game).'); AUTO.tdN = 0; g.hanhDongTran({ loai: 'giao_chien' }); return 400; }
          if (++AUTO.tdN > 400) return autoStop('Trận kéo quá dài, mời đạo hữu xem.');
          const a = safe(() => AM.nextAutomatedAction(r.tran, ctxNow().content, tuDanhCfg()), null); if (a) safe(() => g.hanhDongTran(a)); return 350; }
        const ids = safe(() => (r.tran.dich || []).flatMap((x) => [x.id, x.ma, x.goc, x.enemyId].filter(Boolean)), []) || [];
        if (CFG.san.khongToc === 'bo_qua' && CFG.san.chay === 'tu') { for (const i of ids) AUTO.skipEnemy[i] = 1; alog('⏭ Trận này game không cho tốc chiến (địch tinh anh, bị ép đánh hoặc đang bị thương): bỏ qua con này.'); return autoFlee('Trận không cho tốc chiến'); }
        return autoStop('Trận này game không cho tốc chiến. Mời đạo hữu tự đánh tay, hoặc đổi "Trận không cho tốc chiến" thành Bỏ qua con đó.', false, 'khongToc'); }
      alog('⚔ Tốc chiến (game dự đoán thắng).'); g.tocChienTran(); return;
    }
    // 2. Đang trong sự kiện
    if (r.active) {
      if (AUTO.mode === 'tong' && r.active.waiting && r.active.waiting.kind === 'be_quan') { const w = tmBeQuan(r, g); if (w !== undefined) return w; }   /* tm4-1245: trấn thủ cho tông giao */
      const v = g.encounterView(); if (!v) return autoStop('Sự kiện lạ, không đọc được.');
      if (v.waiting === 'xu_tri') return autoXuTri();
      if (v.waiting === 'enemy_escape') { if (typeof g.choosePursuit !== 'function') return autoStop('Địch bỏ chạy. Mời đạo hữu chọn đuổi theo hay buông tha.');
        const want = CFG.san.dichChay === 'duoi' ? 'chase' : 'release'; alog(want === 'chase' ? '🏃 Địch mang thương bỏ chạy: đuổi theo.' : '🕊 Địch mang thương bỏ chạy: buông tha.'); g.choosePursuit(want); return 500; }
      if (v.done) { const tail = (v.transcript || []).slice(-4).map((x) => x.text || '').join(' ');
        if (AUTO.st && !AUTO.daDem) { const all = (v.transcript || []).map((x) => x.text || '').join('\n'); if (/(^|\n)\s*Đánh bại /.test(all)) AUTO.st.thang++; }   // trận game tự giải trong sự kiện: đếm theo dòng "Đánh bại …" của game
        AUTO.daDem = false; g.closeEncounter(); AUTO.hunting = false; AUTO.ht = null; AUTO.mayTran = null;
        if (/túi đầy/i.test(tail)) { if (CFG.san.dungTuiDay && !(AUTO.bypass || {}).dungTuiDay) return autoStop('Túi đầy. Dọn túi (bán, cất kho) rồi bấm Bắt đầu lại.', false, 'dungTuiDay'); alog('🎒 Túi đầy: đồ mới được game để riêng chờ xếp lại.'); if (!AUTO.baoTui) { AUTO.baoTui = true; notify('tuiday', 'tuiday|' + Math.floor(r.nam), 'Túi đầy', 'Tự săn vẫn chạy; đồ mới game để riêng chờ xếp lại. Rảnh thì dọn túi.', { open: ['td', 'san'] }); } }
        return; }
      const ch0 = (v.choices || []).filter((c) => c.available); const clean0 = (x) => String(x || '').replace(/[\ue000-\uf8ff]/g, '');
      const bad = ch0.filter((c) => kvBad(ctxNow(), c.text));
      if (bad.length && CFG.san.khiVan !== 'ne') return autoStop('Gặp "' + clean0(v.ten || v.id) + '": có lựa chọn ra tay với linh thú hiền (' + bad.map((c) => '"' + clean0(c.text) + '"').join(', ') + '). Theo game, làm vậy có thể bị trừ khí vận và tăng tâm ma. Mod dừng để đạo hữu tự chọn.');
      if (bad.length) alog('🕊 Né lựa chọn trừ khí vận: ' + bad.map((c) => '"' + clean0(c.text) + '"').join(', '));
      const ch = ch0.filter((c) => !bad.includes(c));
      if (AUTO.mode === 'tong') { const w = tongEncounter(v, ch, r, g); if (w !== undefined) return w; }
      if (AUTO.mode === 'cd') { const w = cdEncounter(v, ch, r, g); if (w !== undefined) return w; }   /* tm3: Tự cơ duyên */   /* Tông vụ: màn bảng Điện nhiệm vụ, sự kiện của việc */
      if (AUTO.ht && v.id === AUTO.ht.id) { const H = AUTO.ht;
        if (!H.chon) { H.chon = true; const pk = ch.find((c) => H.pick.includes(c.index) && (!c.risk || allowed(c.risk.level)) && !c.xacNhan && !(c.vat || []).length);
          if (pk) { alog('🌿 ' + H.ten + ': ' + clean0(pk.text) + (pk.risk ? ' (' + mucTen(pk.risk.level) + ')' : '') + '.'); g.choose(pk.index); return 600; }
          const thoi = ch.find((c) => c.thoat && !c.risk) || ch.find((c) => !c.risk && !c.check && /^(thôi|để lại|bỏ đi|thu thần thức|rời đi)/i.test(clean0(c.text)));
          if (thoi) { AUTO.htDone['*|' + H.id + '|' + H.k] = r.nam; alog('↩ ' + H.ten + ': lúc này chưa làm được (đang hồi hoặc ngoài màu cho phép), đi tiếp; 1 năm game nữa mới thử lại.'); g.choose(thoi.index); return 500; } }
        // bước sau của việc tại chỗ (vd thú canh ổ thuốc lao ra): có trận trong màu cho phép thì đánh (vẫn theo dự đoán thắng / bỏ chạy), không thì để luật chung xử
        const fight = ch.filter((c) => c.risk && allowed(c.risk.level)).sort((p, q) => MUC_BAC[p.risk.level] - MUC_BAC[q.risk.level])[0];
        if (fight) { alog('⚔ ' + H.ten + ': ' + clean0(fight.text) + ' (' + mucTen(fight.risk.level) + (fight.risk.enemy ? ', ' + fight.risk.enemy : '') + ').'); g.choose(fight.index); return 600; }
        AUTO.ht = null; }
      if (AUTO.hunting && /truy_tim_yeu|san_yeu|hang/.test(v.id)) {
        const f = ch.find((c) => c.risk && allowed(c.risk.level));
        if (f) { alog('🐾 ' + String(f.text).replace(/[\ue000-\uf8ff]/g, '') + ' (' + mucTen(f.risk.level) + ')'); g.choose(f.index); return; }
        const any = ch.find((c) => c.risk); return autoStop('Con yêu thú này ở mức ' + (any ? mucTen(any.risk.level) : 'không rõ') + ', ngoài màu bạn cho phép. Mod không đánh.');
      }
      const clean = (x) => String(x || '').replace(/[\ue000-\uf8ff]/g, '');
      if (Date.now() - (AUTO.danhTraT || 0) < 8000) { AUTO.danhTraT = 0; const f = ch.filter((c) => c.risk).sort((p, q) => MUC_BAC[p.risk.level] - MUC_BAC[q.risk.level])[0];   /* 4.6.3: đánh trả kẻ đuổi nếu game cho là Xanh/Vàng */
        if (f && allowed(f.risk.level)) { alog('⚔ Đánh trả: ' + clean(f.text) + ' (' + mucTen(f.risk.level) + ').'); g.choose(f.index); return 600; }
        return autoStop('Bị đuổi bởi kẻ mạnh hơn (' + (f ? mucTen(f.risk.level) : 'không rõ sức') + '): không đánh trả. Đi xa hoặc vào thành giúp mình, xong mod tự săn tiếp.'); }
      if (CFG.san.gapBienCo !== 'dung') {
        // 1. Có đường rút lui không giao chiến, không cảnh báo, không mất đồ → chọn
        const lui = ch.find((c) => c.thoat && !c.risk && !c.canhBao && !(c.vat || []).length && !c.xacNhan);
        if (lui) { alog('↩ Gặp "' + clean(v.ten || v.id) + '": chọn "' + clean(lui.text) + '" (rút lui an toàn).'); g.choose(lui.index); return; }
        // 2. Mọi lựa chọn đều là giao chiến → chọn trận nhẹ nhất trong màu cho phép (thua thì bỏ chạy như trên)
        if (ch.length && ch.every((c) => c.risk)) { const best = ch.filter((c) => allowed(c.risk.level)).sort((p, q) => MUC_BAC[p.risk.level] - MUC_BAC[q.risk.level])[0];
          if (best) { alog('⚔ Gặp "' + clean(v.ten || v.id) + '": buộc giao chiến, chọn trận nhẹ nhất "' + clean(best.text) + '" (' + mucTen(best.risk.level) + ').'); g.choose(best.index); return; } }
      }
      { const k = chonHeLo(v, ch); if (k) { const lk = v.id + '|' + k.c.index; AUTO.lap = AUTO.lap || {}; if ((AUTO.lap[lk] = (AUTO.lap[lk] || 0) + 1) <= 6) { alog('🔮 "' + clean(v.ten || v.id) + '": chọn "' + clean(k.c.text) + '" (' + k.why + ').'); g.choose(k.c.index); return 600; } } }   /* 4.6.2: Hé lộ chọn lựa có lợi · chống kẹt */
      return autoStop('Gặp biến cố "' + clean(v.ten || v.id) + '": lựa chọn nào cũng có hại hoặc chưa rõ. Xử lý xong mod tự săn tiếp.');
    }
    if (r.bienCo) return autoStop('Có biến cố đang chờ.');
    /* tm3: tên kẻ đuổi lấy từ dữ liệu quái khi game không ghi tên; không quay lại đánh kẻ vừa bị game báo thua (đã gạch ở AUTO.skipEnemy) */
    const tdTen = (td) => (td && td.ten) || safe(() => ctxNow().content.enemies.get(td.enemyId)?.ten, null) || 'kẻ lạ';
    const tdThua = (td) => { const T0 = AUTO.thuaTD || {}; return !!(td && (T0[td.enemyId] || (td.kem || []).some((k) => T0[k.enemyId]))); };   /* nhớ cả khi bấm Chạy lại */
    if (r.truyDuoi && tdThua(r.truyDuoi) && AUTO.tdBao !== r.nam) { AUTO.tdBao = r.nam; alog('🏃 Bị ' + tdTen(r.truyDuoi) + ' đuổi: con này vừa bị game báo thua, không quay lại đánh.'); }
    const trongTong = !!(r.truyDuoi && AUTO.mode === 'tong' && r.viTri === ((typeof r.flags?.mon_phai === 'string' && r.flags.mon_phai) || r.tongMon?.slot));
    if (r.truyDuoi && !trongTong && !tdThua(r.truyDuoi) && typeof g.turnOnPursuer === 'function' && !yen(() => g.turnBackBlock(), 'x') && AUTO.danhTra !== r.nam) { AUTO.danhTra = r.nam; AUTO.danhTraT = Date.now(); alog('↩ Bị ' + tdTen(r.truyDuoi) + ' đuổi: quay lại đánh trả.'); g.turnOnPursuer(); return 500; }   /* 4.6.3 */
    if (r.truyDuoi) { const sm0 = (typeof r.flags?.mon_phai === 'string' && r.flags.mon_phai) || r.tongMon?.slot; if (!(AUTO.mode === 'tong' && sm0 && r.viTri === sm0)) return autoStop('Đang bị truy đuổi sau khi bỏ chạy. Mời đạo hữu tự xử lý (đi xa, vào thành, hoặc đánh).' + (AUTO.mode === 'tong' ? ' Tông vụ chỉ làm tiếp khi đang ở trong sơn môn.' : '')); if (AUTO.tdTong !== Math.floor(r.nam * 4)) { AUTO.tdTong = Math.floor(r.nam * 4); alog('🏃 Đang bị truy đuổi nhưng ở trong sơn môn: làm tiếp việc trong tông, không đi nơi khác.'); } }   /* tm3-1845 (Huy) */
    // 3. Điều kiện an toàn
    if (Number(nv.thuongThe) > 0 && CFG.san.anDan && CFG.san.anDan !== 'tat') { const p = danHoi(nv); const kk = Math.floor(r.nam * 12) + '|' + nv.thuongThe;   /* 4.6: tự ăn đan chữa thương */
      if (p && AUTO.anKey !== kk) { AUTO.anKey = kk; alog('💊 Bị thương: ăn ' + p.ten + ' (phẩm ' + p.pc + ').'); safe(() => G().useItem(p.id)); return 600; } }
    if (CFG.san.dungThuong && !BY.dungThuong && Number(nv.thuongThe) > 0) return autoStop('Đang bị thương' + (danHoi(nv) ? '' : ', túi không có đan chữa dùng được. ' + (safe(() => danGoiY(ctxNow(), 'thuong'), '') || '')) + ' Chữa thương rồi săn tiếp.', false, 'dungThuong');
    const max = safe(() => fn('character/character', 'thoNguyenToiDa')(nv), null);
    if (max && !BY.thoMin && max - nv.tuoi < (Number(CFG.san.thoMin) || 0)) return autoStop('Thọ còn dưới ' + CFG.san.thoMin + ' năm.', false, 'thoMin');
    if (canDotPhaLon(nv)) { if (CFG.san.dungDotPha && !BY.dungDotPha) return autoStop('Đủ tu vi đột phá cảnh giới lớn: lo đột phá trước.', false, 'dungDotPha');
      if (!AUTO.warnFull) { AUTO.warnFull = true; alog('⚠ Tu vi đã đầy, đủ đột phá cảnh giới lớn. Săn tiếp chỉ được linh thạch, đồ rơi.');
        notify('tvday', 'tvday|' + nv.canhGioi + '|' + Math.floor(r.nam), 'Tu vi đã đầy', 'Đủ đột phá cảnh giới lớn. Tự săn vẫn chạy (chỉ được linh thạch, đồ rơi, khí vận); lo đột phá khi tiện.', { open: ['tl', 'mt'] }); toast('⚠ Tu vi đã đầy: săn tiếp chỉ được linh thạch và đồ rơi.'); } }
    if (AUTO.mode === 'tong') return tongStep(r, nv, g);
    if (AUTO.mode === 'cd') return cdStep(r, nv, g);   /* Tông vụ: không săn, không hành tẩu, không tính giới hạn số lần săn */
    if (Number(CFG.san.dungLT) > 0 && !BY.dungLT && (Number(nv.linhThach) || 0) >= Number(CFG.san.dungLT)) return autoStop('Đã có đủ ' + num(CFG.san.dungLT) + ' linh thạch.', false, 'dungLT');
    if (AUTO.n >= (Number(CFG.san.toiDa) || 60)) return autoStop('Đã săn đủ ' + AUTO.n + ' lần theo cài đặt.', false, 'toiDa');
    // 3b. Hành tẩu: việc tại chỗ (hái thuốc, đào quặng, thần thức quét vùng) theo cài đặt, mỗi việc mỗi nơi tối đa 1 lần / 3 năm game
    const conSan = !yen(() => g.targetHuntBlock(), 'x') && (yen(() => g.huntTargets(), []) || []).some((t) => allowed(yen(() => g.huntRisk(t.id, !!CFG.san.dauDan)?.level)) && !(AUTO.skipEnemy || {})[t.id] && !(CFG.san.boQua || {})[t.id]);   /* 4.6.3: săn hết lượt rồi mới hành tẩu */
    if (!conSan && !AUTO.baoTui && !(Number(nv.thuongThe) > 0) && CFG.san.ht && CFG.san.ht.bat !== false && typeof g.chooseActivity === 'function') { const cx0 = ctxNow(); const hd = cx0 ? htViecHere(cx0) : [];
      for (const [id, k, pick, ten] of HT_VIEC) { if (!htBat(k) || !hd.some((h) => h.id === id)) continue; const key = r.viTri + '|' + id + '|' + k; const t0 = AUTO.htDone[key]; if (t0 !== undefined && r.nam - t0 < 3) continue; const tg = AUTO.htDone['*|' + id + '|' + k]; if (tg !== undefined && r.nam - tg < 1) continue;
        AUTO.htDone[key] = r.nam; if (r.oNoi !== r.viTri) safe(() => g.reopenPlace());
        if (!safe(() => { g.chooseActivity(id); return true; }, false)) continue; AUTO.ht = { id, pick, ten, k, chon: false }; alog('🌿 ' + ten + ' ở ' + placeName(cx0, r.viTri) + '.'); return 600; } }
    // 4. Săn tại chỗ nếu được
    const block = g.targetHuntBlock();
    if (!block) {
      const cx = ctxNow();
      const T = (g.huntTargets() || []).map((t) => ({ ...t, lv: safe(() => g.huntRisk(t.id, !!CFG.san.dauDan)?.level, null), cg: enemyCg(cx, t.id) }))
        .filter((t) => allowed(t.lv) && !(CFG.san.boQua || {})[t.id] && !(AUTO.skipEnemy || {})[t.id] && !(CFG.san.boHac !== false && laHac(t.ten)) && (CFG.san.capMode === 'san' || capOk(t.cg)));   /* 4.6.2: vùng còn lượt thì đánh hết con Xanh/Vàng, sàn cấp chỉ dùng khi chọn vùng mới */
      if (T.length) {
        T.sort((x, y) => (CFG.san.uuTienTamHuyet ? MUC_BAC[y.lv] - MUC_BAC[x.lv] : MUC_BAC[x.lv] - MUC_BAC[y.lv]) || ((CFG.san.dauDan ? x.apexMonths - y.apexMonths : x.months - y.months)));
        const t = T[0]; AUTO.hunting = true; AUTO.n++;
        if (CFG.san.capMode === 'tu' && AUTO.base === null && t.cg !== null) { AUTO.base = t.cg; alog('📏 Lấy mốc cấp quái: ' + realmName(t.cg, 0).replace(/ Sơ kỳ$/, '') + '. Chỉ săn quái chênh tối đa 1 cảnh giới.'); }
        alog('🔎 Lần ' + AUTO.n + ': lần theo ' + (CFG.san.dauDan ? 'hang đầu đàn ' : '') + t.ten + ' ở ' + safe(() => G().readCtx ? placeName(ctxNow(), r.viTri) : r.viTri, r.viTri) + ' (' + mucTen(t.lv) + ', ~' + yrs((CFG.san.dauDan ? t.apexMonths : t.months) / 12) + ').');
        g.targetedHunt(t.id, !!CFG.san.dauDan); return 600;
      }
      AUTO.tired[r.viTri] = r.nam;
    }
    // 5. Chuyển sang vùng hoang dã khác hợp màu, gần nhất
    const ctx = ctxNow(); if (!ctx) return autoStop('Không đọc được bản đồ.');
    let best = null; let hoiSom = null; const goc = AUTO.origin || r.viTri;   /* 4.6.2: mở rộng dần từ chỗ bắt đầu — săn sạch vùng gần nhất rồi mới ra xa; phạm vi = số vùng */
    const conLuot = (slot) => { const t = (ctx.run.sanYeu || {})[slot]; return t ? 3 - Math.max(0, t[0] - (ctx.run.nam - t[1]) / 2) : 3; };
    const me = Number(nv.canhGioi) || 0; const C0 = [];
    for (const slot of ctx.run.daKhamPha) { const inf = safe(() => ctx.world.info(slot), null); if (!inf || !inf.diaDanh || !inf.diaDanh.hoang_da) continue;
      const lv = regionLevel(ctx, slot); if (!allowed(lv)) continue; if (typeof inf.capNen === 'number' && inf.capNen < me - 1) continue;
      const yo = slot === goc ? 0 : travelBetween(ctx, goc, slot); if (yo === null) continue; C0.push({ slot, yo, inf }); }
    C0.sort((a, b) => a.yo - b.yo); const vong = C0.slice(0, Math.max(1, Number(CFG.san.soVung) || 8));
    for (const x of vong) { const slot = x.slot; if (slot === r.viTri) continue; const tired = AUTO.tired[slot]; if (tired !== undefined && r.nam - tired < 5) continue;
      if (safe(() => g.travelBlockReason(slot), null)) continue;
      const cl = conLuot(slot); if (cl < 1) { const cho = (1 - cl) * 2; if (hoiSom === null || cho < hoiSom) hoiSom = cho; continue; }
      const y = travelY(ctx, slot); if (y === null) continue; const dd = Math.floor(cl) / (y + 0.25) - ((MUC_BAC[regionLevel(ctx, slot)] || 0) > 0 ? 0.3 : 0);   /* 4.6.3: lượt săn / năm đường từ chỗ đang đứng → đi vòng, không quay lại */
      if (!best || dd > best.dd) best = { slot, y, yo: x.yo, dd, ten: x.inf.ten }; }
    if (!best) for (const x of C0.slice(vong.length)) { if (x.slot === r.viTri || conLuot(x.slot) < 1 || safe(() => g.travelBlockReason(x.slot), null)) continue; const tired = AUTO.tired[x.slot]; if (tired !== undefined && r.nam - tired < 5) continue; const y = travelY(ctx, x.slot); if (y === null || y > 1) continue; best = { slot: x.slot, y, yo: x.yo, ten: x.inf.ten }; break; }   /* 4.6.2: cụm gần cạn hết thì nới ra vùng kế tiếp (≤ 1 năm đường), hồi lượt thì quay về */
    if (!best) return autoStop('Đã săn cạn ' + vong.length + ' vùng quanh chỗ bắt đầu' + (hoiSom !== null ? ' (vùng gần nhất hồi lượt sau ~' + yrs(hoiSom) + ', bế quan chờ rồi bấm Bắt đầu lại)' : '') + (CFG.san.capMode !== 'tat' ? ', cấp quái ' + capText() : '') + (Object.keys(CFG.san.boQua || {}).length ? ', trừ con đã đánh dấu Không đánh' : '') + '. Có thể đã săn cạn: đổi màu, nới khu vực hoặc bắt đầu ở chỗ khác.');
    alog('🚶 Đi tới ' + best.ten + ' (' + mucTen(regionLevel(ctx, best.slot)) + ', ' + yrs(best.y) + ').'); AUTO.prevSlot = r.viTri; AUTO.lastSlot = best.slot; g.travelTo(best.slot); return 700;
  }

  // Thắng tu sĩ: game hỏi cách xử trí kẻ bại trận (cachXuTri / xuTri của game). Có hậu quả hoặc chưa dùng được thì luôn dừng hỏi.
  /* 4.6.2: chọn lựa trong sự kiện theo Hé lộ (đọc hiệu ứng thật của game): có lợi không hại > đánh thắng được (Xanh/Vàng) > rút lui an toàn */
  function chonHeLo(v, ch) { const ct = safe(() => ctxNow().content, null); if (!ct) return null; const def = safe(() => ct.encounters.get(v.id), null); const defs = def ? safe(() => choiceDefs(def), []) : [];
    const sach = (x) => String(x || '').replace(/<[^>]*>/g, '').replace(/[\ue000-\uf8ff]/g, '').trim(); const vars = safe(() => TT.state().run.active?.vars, null) || {}; const cg = safe(() => runNow().nhanVat.canhGioi, 0) || 0;
    const L = []; for (const c of ch) { if (c.xacNhan || (c.vat || []).length || c.canhBao) continue; const d0 = defs.find((x) => x.re.test(sach(c.text))); const pl = safe(() => phanLoaiLC(ct, d0 ? d0.o : null, vars, cg, c.available), null); if (!pl) continue;
      const hai = pl.dong.some((x) => x[0] === 'hai'); const p = c.chance && EV_API.tiLeThat ? safe(() => EV_API.tiLeThat(c), null) : null; const chac = p === null || p >= 0.6;
      if (c.risk) { if (allowed(c.risk.level) && !pl.manh) L.push({ c, d: (pl.tier === 'kc' ? 30 : pl.tier === 'loi' ? 20 : 10) - (MUC_BAC[c.risk.level] || 0), why: 'đánh thắng được' + (pl.tier === 'kc' || pl.tier === 'loi' ? ', có thưởng' : '') }); continue; }
      if (hai || !chac) continue; if (pl.tier === 'kc') L.push({ c, d: 40, why: 'lợi lớn' }); else if (pl.tier === 'loi') L.push({ c, d: 25, why: 'có lợi' }); else if (c.thoat) L.push({ c, d: 1, why: 'rút lui an toàn' }); else if (pl.tier === 'trong') L.push({ c, d: 0, why: 'không hại' }); }
    L.sort((a, b) => b.d - a.d); return L[0] || null; }
  function autoXuTri() {
    const g = G(); const want = CFG.san.xuTri || 'hoi';
    if (want === 'hoi' || typeof g.xuTri !== 'function') return autoStop('Thắng tu sĩ: mời đạo hữu chọn cách xử trí kẻ bại trận (cài đặt đang là "Hỏi tôi").');
    const o = (safe(() => g.cachXuTri(), []) || []).find((x) => x.id === want);
    if (!o) return autoStop('Thắng tu sĩ, nhưng lúc này game không cho "' + XU_TEN[want] + '". Mời đạo hữu tự chọn.');
    if (o.canhBao) return autoStop('Thắng tu sĩ. "' + XU_TEN[want] + '" sẽ kéo theo: ' + o.canhBao + '. Mod dừng để đạo hữu tự quyết.');
    alog('⚖ Xử trí kẻ bại trận: ' + XU_TEN[want] + '.'); if (AUTO.st) AUTO.st.xuTri++; g.xuTri(want); return 500;
  }

  // Trận dự đoán thua: bỏ chạy theo đúng luật game. Thứ tự ít hại nhất: linh thạch → đồ rẻ (dưới Thiên phẩm, không khóa) → hỏi đạo hữu có đốt thọ (huyết độn) không.
  function autoFlee(lyDo) {
    const ld = lyDo || 'Trận dự đoán thua'; const A = C('combat/actions'); const g = G(); const c = safe(() => g.readCtx(), null); const t = c?.run?.tran;
    if (!t || CFG.san.chay !== 'tu' || !A.giaBoChay) return autoStop('Game dự đoán THUA trận này. Mời đạo hữu tự xử lý (nút Bỏ chạy trong trận).');
    const blk = safe(() => A.escapeBlock(t), null); if (blk) return autoStop('Không thể bỏ chạy: ' + blk + '. Mời đạo hữu tự xử lý ngay!');
    const greed = safe(() => A.escapeGreed(t), 'all'); const cost = safe(() => A.giaBoChay(t), null); if (!cost) return autoStop('Không đọc được giá bỏ chạy. Mời đạo hữu tự xử lý.');
    const nv = c.run.nhanVat; const lt = Math.max(0, (t.ta.linhThach ?? nv.linhThach) - (t.ta.linhThachMat || 0));
    const chance = (nem) => safe(() => A.tiLeThoatNem(t, nem, c.content), 0);
    const go = (nem, msg) => { if (AUTO.st) AUTO.st.chay++; alog('🏃 ' + msg); feed('🏃 ' + msg); g.hanhDongTran({ loai: 'bo_chay', gia: 'nem_do', nem }); return 500; };
    // 1. Linh thạch (người và tu sĩ nhận; yêu thú không màng linh thạch)
    if (greed === 'all' && lt >= cost.linhThach && chance({ linhThach: cost.linhThach }) >= 1) return go({ linhThach: cost.linhThach }, ld + ': ném ' + num(cost.linhThach) + ' linh thạch để thoát (chắc thoát 100%).');
    // 2. Đồ rẻ nhất trước, bỏ qua đồ khóa và đồ từ Thiên phẩm trở lên
    if (greed !== 'none') {
      const locked = new Set([...(nv.lockedItems || []), ...(safe(() => [...boMon(nv).keys()], []) || [])]); const items = Object.entries(t.ta.tui || {}).map(([id, n]) => ({ id, n: Math.floor(n), it: c.content.items.get(id) }))
        .filter((x) => x.n > 0 && x.it && x.it.gia > 0 && !locked.has(x.id) && (x.it.pham_cap ?? 2) < 5 && !x.it.thuoc && x.it.loai !== 'lenh_bai').sort((p, q) => p.it.gia - q.it.gia);
      const nem = { items: {} }; let val = 0; if (greed === 'all' && lt > 0) { nem.linhThach = Math.min(lt, cost.linhThach); val = nem.linhThach; }
      for (const x of items) { if (val >= cost.linhThach) break; const need = Math.ceil((cost.linhThach - val) / x.it.gia); const k = Math.min(x.n, need); nem.items[x.id] = k; val += k * x.it.gia; }
      if (val >= cost.linhThach && chance(nem) >= 1) { const ds = Object.entries(nem.items).map(([id, k]) => itemName(c, id) + ' ×' + k).join(', ');
        return go(nem, ld + ': ném ' + (nem.linhThach ? num(nem.linhThach) + ' linh thạch' + (ds ? ' + ' : '') : '') + ds + ' để thoát (chắc thoát 100%).'); }
    }
    // 3. Huyết độn tốn thọ: luôn hỏi đạo hữu, không tự làm
    if (lyDo) return autoStop(lyDo + ': bỏ chạy cần đốt thọ (huyết độn), mod không làm. Mời đạo hữu tự đánh tay hoặc tự chọn.', false, 'khongToc');
    const max = safe(() => fn('character/character', 'thoNguyenToiDa')(nv), null); const con = max ? max - nv.tuoi : null;
    AUTO.on = false; clearTimeout(AUTO.timer); autoBadge();
    const why = greed === 'none' ? 'Đối phương (quỷ, thi hoặc yêu vương) không nhận linh thạch hay đồ' : 'Linh thạch và đồ rẻ không đủ ' + num(cost.linhThach) + ' giá trị để chắc thoát';
    alog('⚠ ' + why + '. Hỏi đạo hữu có huyết độn không.'); feed('⚠ Tự săn: trận dự đoán thua. ' + why + '.');
    const w = WIN.el; if (w) w.style.display = 'none';
    Promise.resolve(safe(() => TT.ui.confirm({ title: '⚠ Trận dự đoán THUA', text: why + '. Đường thoát còn lại: Huyết độn, đốt ' + cost.nam + ' năm thọ nguyên' + (con !== null ? ' (thọ còn ' + Math.floor(con) + ' năm)' : '') + '. Không đồng ý thì mod dừng để đạo hữu tự đánh hoặc tự chọn cách khác.', ok: 'Đốt ' + cost.nam + ' năm thọ để thoát' }), false)).then((ok) => {
      if (w && WIN.el === w) w.style.display = 'flex';
      if (ok) { try { G().hanhDongTran({ loai: 'bo_chay', gia: 'huyet_don' }); if (AUTO.st) AUTO.st.chay++; alog('🩸 Đạo hữu chọn huyết độn: đốt ' + cost.nam + ' năm thọ để thoát.'); } catch (e) { note(e); } AUTO.why = 'Đã huyết độn thoát trận. Kiểm tra thương thế rồi bấm Bắt đầu lại.'; }
      else AUTO.why = 'Trận dự đoán thua, đạo hữu tự xử lý.';
      safe(autoSync);
    });
  }

/*@HET tu_dong*/
/*@KHOI tu_tong v1*/
  // ═════ TỰ TÔNG VỤ: việc bảng Điện nhiệm vụ, việc thường trực, ưu tiên việc tông giao ═════
  // Chạy chung bộ máy Tự săn (AUTO.mode = 'tong'): trận, bỏ chạy, xử trí, ăn đan, điều kiện dừng giữ nguyên luật của Tự săn.
  // Chỉ bấm hộ bằng nút game mở cho mod: chooseActivity, nhanViec, lamViecThuongTruc, travelTo, enterNode, doErrand, choose, resume.
  // Không tự bỏ việc đã nhận (bỏ việc bị phạt): không kịp hạn thì dừng báo đạo hữu.
  const tmClean = (x) => String(x || '').replace(/<[^>]*>/g, '').replace(/[-]/g, '').trim();
  const tmLaNgoaiVu = (o) => { const f = safe(() => C('world/bounty').isErrandJob, null); return typeof f === 'function' ? !!yen(() => f(o), false) : (!o.giver && (o.kind === 'envoy' || o.kind === 'escort')); };
  /* việc của sư môn đã nhận: nhận ở sơn môn mình (bảng Điện nhiệm vụ, ngoại vụ), không phải việc nhờ vả / việc thuê nhà */
  const tmViec = (r) => { const s = r && r.tongMon && r.tongMon.slot; return ((r && r.viecNhan) || []).filter((v) => v && !v.giver && !v.house && (v.tuNoi === s || v.duty || tmLaNgoaiVu(v))).sort((a, b) => (a.hetHanNam || 0) - (b.hetHanNam || 0)); };
  const tmDuty = (r) => { const d = r && r.tongMon && r.tongMon.duty; return d && (d.done || 0) < (d.need || 1) ? d : null; };
  const DUTY_TEN = { bounty: 'việc Điện nhiệm vụ', place: 'việc ở nơi đặc trưng', order: 'đơn của tông', hall: 'việc chức đường', errand: 'việc ngoại vụ', guard: 'trấn thủ' };
  /* tm4-1245 (Huy: ưu tiên đủ mọi loại tông giao). Luật theo mã game (progress/sect_law, sect_guard, tong_mon):
     bounty: xong việc bảng có cống hiến, địch ≥ dutyGap = min(minGap, cảnh giới tối đa − mình) · errand: xong bất kỳ ngoại vụ nào (game tự giao 1 việc có cờ duty)
     place / hall: lựa chọn có hiệu ứng nghia_vu_dem ở việc trong sơn môn · order: giao đơn ở Bảo khố (cần đủ món, món khóa không tính) · guard: Trấn thủ = bế quan ở sơn môn, tính theo năm */
  const DUTY_NUI = ['place', 'order', 'guard', 'hall'];
  const tmDutyGap = (ctx, d) => { const g0 = Number(d && d.minGap) || 0; const f = fn('progress/sect_law', 'dutyGap'); if (f) { const v = safe(() => f(ctx, g0), null); if (Number.isFinite(v)) return v; }
    const R = C('kernel/realms'); return Math.min(g0, (R.CANH_GIOI_MAX ?? 5) - (Number(ctx.run.nhanVat.canhGioi) || 0)); };
  /* việc đã nhận này làm xong có được tính cho tông giao đang có không */
  const tmTinhDuty = (ctx, r, v, du) => { if (!du || !v) return false; if (v.duty) return true; const nv = tmLaNgoaiVu(v); if (du.kind === 'errand') return nv;
    if (du.kind !== 'bounty' || nv || v.giver || v.house || !v.congHien) return false;
    const cg = safe(() => fn('world/bounty', 'bountyRealm')(ctx, r, v), null); return cg !== null && cg !== undefined && cg - (Number(r.nhanVat.canhGioi) || 0) >= tmDutyGap(ctx, du); };
  /* việc đã nhận: việc tính cho tông giao lên trước, trừ khi có việc thường sắp trễ hạn (dư < 1 năm sau khi trừ đường đi) */
  const tmSlack = (ctx, r, v) => { const y = travelY(ctx, v.slot); return ((Number(v.hetHanNam) || 0) - r.nam) - (y === null ? 0 : y); };
  const tmViecXep = (ctx, r) => { const L = tmViec(r); const du = CFG.tm.uuTienTongGiao ? tmDuty(r) : null; if (!du || L.length < 2) return L;
    const co = L.filter((v) => tmTinhDuty(ctx, r, v, du)); if (!co.length || co.length === L.length) return L;
    if (L.some((v) => !co.includes(v) && tmSlack(ctx, r, v) < 1)) return L;
    return [...co, ...L.filter((v) => !co.includes(v))]; };
  const TM_ENC = {};
  const tmEncCo = (ctx, id, re) => { const k = id + '|' + re.source; if (!(k in TM_ENC)) TM_ENC[k] = !!safe(() => re.test(JSON.stringify(ctx.content.encounters.get(id))), false); return TM_ENC[k]; };
  /* chọn lựa chọn đang hiện có hiệu ứng khớp re trong dữ liệu sự kiện (khớp chữ, không thì theo vị trí) */
  function tmChonKhoa(ctx, encId, ch, re) {
    const enc = safe(() => ctx.content.encounters.get(encId), null); if (!enc) return null;
    const nm = (x) => tmClean(x).replace(/\{[^}]*\}/g, '').replace(/\s+/g, ' ').trim().toLowerCase(); const all = [];
    (function walk(o, d) { if (!o || typeof o !== 'object' || d > 10) return; if (Array.isArray(o)) { for (const x of o) walk(x, d + 1); return; }
      if (typeof o.text === 'string') all.push(o); for (const k of Object.keys(o)) if (o[k] && typeof o[k] === 'object') walk(o[k], d + 1); })(enc, 0);
    for (const c of ch) { if (c.thoat) continue; const t = nm(c.text); const top = (enc.choices || [])[c.index];
      let hit = top && nm(top.text) === t ? top : all.find((o) => nm(o.text) === t && t); if (!hit) hit = top;
      if (hit && safe(() => re.test(JSON.stringify(hit)), false)) return c; }
    return null; }
  /* làm tông giao trong sơn môn (place / order / guard / hall). Trả số ms nếu đã bấm, null nếu lúc này không làm được (ghi lý do, năm nay không thử lại) */
  function tmGiaoTaiNui(ctx, r, g, T) {
    const du = CFG.tm.uuTienTongGiao && CFG.tm.giaoTaiNui ? tmDuty(r) : null; if (!du || !DUTY_NUI.includes(du.kind)) return null;
    const S0 = r.tongMon; if (!S0 || r.viTri !== S0.slot) return null;
    const nam = Math.floor(r.nam); T.giaoBo = T.giaoBo || {}; if (T.giaoBo[du.kind] === nam) return null;
    const ten0 = DUTY_TEN[du.kind] || du.kind;
    const bo = (why) => { T.giaoBo[du.kind] = nam; T.giaoLyDo = '📋 Tông giao (' + ten0 + ') chưa làm được: ' + why; alog(T.giaoLyDo); return null; };
    const dn = Number(du.done) || 0; if (T.giaoDem0 !== dn) { T.giaoDem0 = dn; T.giaoMo = 0; }
    if (++T.giaoMo > 4) return bo('đã mở việc ' + (T.giaoMo - 1) + ' lần mà chưa tính thêm. Mời đạo hữu xem.');
    const hd = safe(() => htViecHere(ctx), []) || [];
    const mo = (h, extra) => { const ten = tmClean(h.ten) || ten0; T.giao = Object.assign({ id: h.id, kind: du.kind, ten, done0: dn, chon: 0 }, extra || {}); T.giaoLyDo = '';
      if (r.oNoi !== r.viTri) safe(() => g.reopenPlace()); alog('📋 Làm tông giao (' + ten0 + ' ' + dn + '/' + (du.need ?? '?') + '): mở ' + ten + '.'); g.chooseActivity(h.id); return 700; };
    if (du.kind === 'guard') {
      if (S0.trial) return bo('đang có án treo ở Chấp pháp đường, game không cho trấn thủ.');
      const h = hd.find((x) => x.id === 'ev.tran_thu') || hd.find((x) => /trấn thủ/i.test(tmClean(x.ten))); if (!h) return bo('không thấy mục Trấn thủ trong sơn môn.');
      return mo(h); }
    if (du.kind === 'order') {
      const o = safe(() => fn('progress/tong_mon', 'sectOrder')(ctx), null); if (!o) return bo('tông chưa ra đơn.');
      const co = Number(safe(() => fn('progress/tong_mon', 'orderHave')(ctx, o.id), 0)) || 0; const ten = itemName(ctx, o.id);
      if (co < o.qty) { const sl = Number(r.nhanVat.tuiDo?.[o.id]) || 0; return bo('đơn cần ' + ten + ' ×' + o.qty + ', đang có ' + sl + (sl >= o.qty ? ' nhưng món đang KHÓA (mở khóa thì mod giao)' : '') + '. Đủ món thì mod tự giao.'); }
      const h = hd.find((x) => tmEncCo(ctx, x.id, /don_tong/)); if (!h) return bo('không thấy Bảo khố có mục giao đơn.');
      return mo(h); }
    if (du.kind === 'hall' && !S0.hall) return bo('chưa nhận chức đường: vào Chấp sự đường chọn một đường (mod không tự chọn chức).');
    const re = new RegExp('"nghia_vu_dem"\\s*:\\s*"' + du.kind + '"');
    const h = hd.find((x) => tmEncCo(ctx, x.id, re)); if (!h) return bo('chưa có việc trong sơn môn tính cho nghĩa vụ này (có thể đang hồi, thử lại năm sau).');
    return mo(h, { re }); }
  /* bước trong sự kiện tông giao mod vừa mở */
  function tmGiaoEnc(v, ch, r, g, T) {
    const G0 = T.giao; const ctx = ctxNow(); const du = tmDuty(r);
    const xong = !du || du.kind !== G0.kind || (Number(du.done) || 0) > G0.done0;
    const dong = (why) => { alog('📋 ' + G0.ten + ': ' + why); T.giao = null; const th = ch.find((c) => c.thoat && !c.risk && !(c.vat || []).length);
      if (th) { g.choose(th.index); return 600; } if (typeof g.resume === 'function') g.resume(null); else g.closeEncounter(); return 600; };
    if (G0.chon && xong) return dong(du && du.kind === G0.kind ? 'tông giao ' + (Number(du.done) || 0) + '/' + du.need + ', rời đi.' : 'xong việc tông giao.');
    if (G0.kind === 'guard') { if (G0.chon) return dong('chưa vào được trấn thủ.');
      const c = ch.find((x) => !x.thoat && !x.risk && !(x.vat || []).length && !x.xacNhan); if (!c) return dong('chưa có chỗ trấn thủ mở cho bậc của đạo hữu.');
      G0.chon = 1; alog('🛡 Nhận trấn thủ: ' + tmClean(c.text) + '.'); g.choose(c.index); return 700; }
    if (G0.kind === 'order') { const c = ch.find((x) => /^đơn của tông/i.test(tmClean(x.text)));
      if (c) { G0.chon = 1; alog('📦 Giao ' + tmClean(c.text) + '.'); g.choose(c.index); return 700; }
      if ((G0.menu = (G0.menu || 0) + 1) <= 2) { const m = tmChonKhoa(ctx, v.id, ch, /don_tong/); if (m) { alog('📦 ' + G0.ten + ': mở "' + tmClean(m.text) + '".'); g.choose(m.index); return 600; } }
      return dong('không thấy mục giao đơn (thiếu món hoặc kỳ này đã giao).'); }
    if ((G0.chon || 0) < 4) { const c = tmChonKhoa(ctx, v.id, ch, G0.re);
      if (c) { if (c.risk && !allowed(c.risk.level)) return dong('việc có trận ' + mucTen(c.risk.level) + ', ngoài màu cho phép.');
        G0.chon = (G0.chon || 0) + 1; alog('📋 ' + G0.ten + ': chọn "' + tmClean(c.text) + '" (tính cho tông giao).'); g.choose(c.index); return 700; }
      if (!G0.chon) return dong('lúc này không có lựa chọn tính cho tông giao.'); }
    return tmBuoc(v, ch, { ten: G0.ten }, g); }
  /* đang chờ bế quan sau khi nhận trấn thủ: nhập định đúng số năm còn thiếu (mốc gần nhất game cho) */
  function tmBeQuan(r, g) {
    const T = AUTO.tm; const G0 = T && T.giao; if (!G0 || G0.kind !== 'guard') return undefined;
    const du = tmDuty(r); if (!du || du.kind !== 'guard') { T.giao = null; alog('🛡 Tông giao trấn thủ không còn: không nhập định.'); safe(() => g.nhapDinh(null)); return 600; }
    if (G0.bqDem !== (Number(du.done) || 0)) { G0.bqDem = Number(du.done) || 0; G0.bq = 0; }
    if ((G0.bq = (G0.bq || 0) + 1) > 3) return tmDung('Trấn thủ: bấm nhập định ' + (G0.bq - 1) + ' lần mà chưa vào. Mời đạo hữu xem.', false, 'tmKet');
    const p = safe(() => g.chuanBiBeQuan({ nam: 1, dan: [] }), null); const cb = p && p.cb; if (cb && cb.chan) { T.giao = null; safe(() => g.nhapDinh(null)); return tmDung('Trấn thủ: ' + cb.chan + '.', false, 'tmKet'); }
    const con = Math.max(0, (Number(du.need) || 0) - (Number(du.done) || 0)); const moc = ((cb && cb.moc) || []).filter((x) => Number(x) > 0);
    const nam = moc.find((x) => x >= con - 1e-9) ?? moc[moc.length - 1] ?? 1;
    alog('🛡 Trấn thủ: nhập định ' + yrs(nam) + ' (tông giao còn thiếu ' + yrs(con) + ').'); g.nhapDinh({ nam, dan: [] }); return 800; }
  /* Điện nhiệm vụ trong danh sách việc của sơn môn: theo id / tên (dữ liệu game), không có thì tìm sự kiện có việc thường trực */
  const tmDien = (ctx) => { const hd = safe(() => htViecHere(ctx), []) || [];
    let h = hd.find((x) => /nhiem_vu/.test(String(x.id)) || /nhiệm vụ/i.test(String(x.ten || '')));
    if (!h) h = hd.find((x) => safe(() => (ctx.content.encounters.get(x.id)?.choices || []).some((c) => c && c.thuong_truc), false));
    return h || null; };
  function tongReset(r) { AUTO.tm = { n: 0, tt: 0, moBang: 0, dong: 0, vaoNode: {}, ch0: Number(r && r.nhanVat && r.nhanVat.congHien) || 0, baoGap: false, vuaMo: false }; }
  const tmBoard = (v, r) => Array.isArray(v.thuongTruc) || /treo|bang|board|bounty/i.test(String((r.active && r.active.waiting && r.active.waiting.kind) || v.waiting || ''));

  function tongStep(r, nv, g) {
    const T = AUTO.tm || (tongReset(r), AUTO.tm); const ctx = ctxNow(); if (!ctx) return autoStop('Không đọc được bản đồ.');
    const S0 = r.tongMon; if (!S0 || !S0.slot) return autoStop('Chưa vào tông môn: Tự tông vụ không có việc để làm.', false, 'tmKhong');
    if (r.admin) return autoStop('Đạo hữu đang là Tông chủ / Lão tổ: không còn việc của đệ tử để làm.', false, 'tmKhong');
    T.vuaMo = false;
    // 1. Đang có việc sư môn: đi làm, việc sớm hết hạn trước
    const jobs = tmViecXep(ctx, r);
    /* tm4-1245: tông giao làm trong sơn môn sắp hết hạn → làm trước việc đã nhận (trừ việc đã nhận sắp trễ hạn) */
    const duN = CFG.tm.uuTienTongGiao && CFG.tm.giaoTaiNui ? tmDuty(r) : null; const nuiOk = !!(duN && DUTY_NUI.includes(duN.kind) && (T.giaoBo || {})[duN.kind] !== Math.floor(r.nam));
    const gapNui = nuiOk && ((Number(duN.deadline) || 0) - r.nam) <= (duN.kind === 'guard' ? Math.max(0, (Number(duN.need) || 0) - (Number(duN.done) || 0)) + 1 : 1.5) && !jobs.some((v) => tmSlack(ctx, r, v) < 1);
    if (gapNui && !T.baoGapNui) { T.baoGapNui = true; alog('⏰ Tông giao (' + (DUTY_TEN[duN.kind] || duN.kind) + ') sắp hết hạn: về sơn môn làm trước.'); }
    if (jobs.length && !gapNui) { const v = jobs[0]; const ten = tmClean(v.ten) || 'việc sư môn'; const con = (Number(v.hetHanNam) || 0) - r.nam;
      if (r.viTri === v.slot) {
        if (tmLaNgoaiVu(v)) { const rows = safe(() => fn('progress/sect_errand', 'errandsAt')(ctx, v.slot), []) || []; const row0 = rows.find((x) => x.id === v.id) || rows[0];
          if (row0 && typeof g.doErrand === 'function') { const k = 'e|' + v.id; T.vaoNode[k] = (T.vaoNode[k] || 0) + 1; if (T.vaoNode[k] > 3) return autoStop('Việc "' + ten + '": đã tới nơi nhưng bấm việc nhiều lần không xong. Mời đạo hữu xem.', false, 'tmKet');
            alog('📨 ' + ten + ': ' + tmClean(row0.text) + '.'); if (r.oNoi !== r.viTri) safe(() => g.reopenPlace()); g.doErrand(row0.id); return 700; } }
        const k = 'n|' + v.id; T.vaoNode[k] = (T.vaoNode[k] || 0) + 1;
        /* tm3: lần vào trước có bỏ chạy (game dự đoán thua) thì không vào lại, tránh vòng vào việc → thua → ném đồ thoát */
        const chayNay = (AUTO.st && AUTO.st.chay) || 0; T.chayVao = T.chayVao || {};
        if (T.chayVao[k] !== undefined && chayNay > T.chayVao[k]) return autoStop('Việc "' + ten + '": địch trong việc mạnh hơn (game dự đoán thua, mod đã bỏ chạy). Mod không vào lại để khỏi mất thêm đồ: mạnh lên rồi bấm Chạy lại, hoặc tự làm.', false, 'tmManh');
        T.chayVao[k] = chayNay;
        if (T.vaoNode[k] > 3) return autoStop('Việc "' + ten + '": đã vào việc ở ' + placeName(ctx, v.slot) + ' ' + (T.vaoNode[k] - 1) + ' lần mà việc chưa xong. Mời đạo hữu xem, xong bấm Chạy lại.', false, 'tmKet');
        alog('🎯 Tới nơi làm việc "' + ten + '": vào việc.'); if (typeof g.enterNode === 'function') g.enterNode(v.slot); else g.travelTo(v.slot); return 700; }
      const y = travelY(ctx, v.slot); if (y === null) return autoStop('Việc "' + ten + '": không tìm được đường tới ' + placeName(ctx, v.slot) + '.', false, 'tmKet');
      if (y > con) return autoStop('Việc "' + ten + '" không kịp hạn (còn ' + yrs(con) + ', đường đi ' + yrs(y) + '). Mod không tự bỏ việc vì bỏ việc bị phạt: đạo hữu tự quyết.', false, 'tmHan');
      const blk = safe(() => g.travelBlockReason(v.slot), null); if (blk) return autoStop('Việc "' + ten + '": không đi tới được (' + blk + ').', false, 'tmKet');
      if (v.slot === S0.slot) { const p = maChanSonMon(ctx, v.slot); if (p) { const ma = maTrenNguoi(ctx); return autoStop('Việc "' + ten + '" ở sơn môn, nhưng tới đó có ' + maPct(p) + ' bị trưởng lão nhìn thấu ma khí và trục xuất' + (ma.length ? ' (đồ ma đang gắn kinh mạch: ' + ma.map((id) => itemName(ctx, id)).join(', ') + ')' : '') + '. Tháo đồ ma khỏi kinh mạch (để trong túi thì không sao) rồi bấm Chạy lại.', false, 'tmMa'); } }   /* tm3 (Huy): tỉ lệ thật của game */
      if (r.truyDuoi) return autoStop('Đang bị truy đuổi: việc "' + ten + '" ở ' + placeName(ctx, v.slot) + ' phải ra khỏi sơn môn nên mod dừng. Hết truy đuổi thì bấm Chạy lại.', false, 'tmKet');
      alog('🚶 Đi làm "' + ten + '" ở ' + placeName(ctx, v.slot) + ' (' + yrs(y) + ', hạn còn ' + yrs(con) + ').'); AUTO.prevSlot = r.viTri; AUTO.lastSlot = v.slot; g.travelTo(v.slot); return 700; }
    // 2. Hết việc: về sơn môn mở Điện nhiệm vụ
    if (!CFG.tm.bang && !CFG.tm.thuongTruc && !nuiOk) return autoStop('Đã tắt cả việc bảng lẫn việc thường trực.', false, 'tmTat');
    if (r.viTri !== S0.slot) { const y = travelY(ctx, S0.slot); const blk = safe(() => g.travelBlockReason(S0.slot), null); if (blk) return autoStop('Không về được sơn môn: ' + blk + '.', false, 'tmKet');
      { const p = maChanSonMon(ctx, S0.slot); if (p) { const ma = maTrenNguoi(ctx); return autoStop('Về sơn môn lúc này có ' + maPct(p) + ' bị trưởng lão nhìn thấu ma khí và trục xuất' + (ma.length ? ' (đồ ma đang gắn kinh mạch: ' + ma.map((id) => itemName(ctx, id)).join(', ') + ')' : '') + '. Tháo đồ ma khỏi kinh mạch (để trong túi thì không sao) rồi bấm Chạy lại.', false, 'tmMa'); } }   /* tm3 (Huy): tỉ lệ thật của game, chặn cả khi bật "Dùng đồ ma đạo" vì bị lộ ở sơn môn là bị trục xuất */
      alog('🏯 Về sơn môn ' + placeName(ctx, S0.slot) + (y !== null ? ' (' + yrs(y) + ')' : '') + ' nhận việc.'); g.travelTo(S0.slot); return 700; }
    { const w = tmGiaoTaiNui(ctx, r, g, T); if (w) return w; if (gapNui && jobs.length) return 300; }   /* tm4-1245: tông giao trong sơn môn trước khi mở bảng */
    if (!CFG.tm.bang && !CFG.tm.thuongTruc) return autoStop('Đã tắt cả việc bảng lẫn việc thường trực.', false, 'tmTat');
    const dien = tmDien(ctx); if (!dien) return autoStop('Không thấy Điện nhiệm vụ trong các việc ở sơn môn (có thể bậc chưa đủ hoặc tông không có điện). Gõ __HTT_TM() trong F12 → Console rồi gửi kết quả để sửa mod.', false, 'tmKet');
    if (++T.moBang > 3) return autoStop('Mở Điện nhiệm vụ nhiều lần mà không làm được gì. Gõ __HTT_TM() trong F12 → Console rồi gửi kết quả để sửa mod.', false, 'tmKet');
    if (r.oNoi !== r.viTri) safe(() => g.reopenPlace());
    T.vuaMo = true; alog('📜 Mở ' + (tmClean(dien.ten) || 'Điện nhiệm vụ') + '.'); g.chooseActivity(dien.id); return 700;
  }

  /* tm2: autoStop không trả gì; trả 0 để autoStep không rơi xuống luật chung của Tự săn (luật đó bấm rút lui, hỏng việc) */
  const tmDung = (...a) => { autoStop(...a); return 0; };
  /* tm3: lựa chọn may rủi (có kiểm tra thành / bại) trong sự kiện của việc: tính tỉ lệ thành thật bằng hàm của game (như ⓘ Hé lộ);
     tỉ lệ thành ≥ ngưỡng cài đặt thì chọn, chọn cái cao nhất. Không tính được tỉ lệ thì không chọn (để dừng hỏi như cũ). Bỏ qua lựa chọn có trận, tốn đồ, cần xác nhận, có cảnh báo. */
  function tmMayRui(v, ch, job, g) {
    const T = AUTO.tm; T.mayLyDo = ''; if (!CFG.tm.mayRui) return undefined;
    const ng = Math.min(100, Math.max(1, Number(CFG.tm.nguongMay) || 70)); const ds = []; let best = null;
    for (const c of ch) { if (!c.chance || c.risk || c.xacNhan || (c.vat || []).length || c.canhBao) continue;
      const p = typeof EV_API.tiLeThat === 'function' ? safe(() => EV_API.tiLeThat(c), null) : null; const ten = tmClean(c.text);
      if (!p || !Number.isFinite(p.ok)) { ds.push('"' + ten + '": không tính được tỉ lệ'); continue; }
      const pc = Math.round(p.ok * 100); ds.push('"' + ten + '": thành ' + pc + '%');
      if (pc >= ng && (!best || p.ok > best.p.ok)) best = { c, p, pc }; }
    if (!ds.length) return undefined;
    if (!best) { T.mayLyDo = ds.join(', ') + ', dưới ngưỡng ' + ng + '%'; return undefined; }
    const lk = 'may|' + v.id + '|' + best.c.index; AUTO.lap = AUTO.lap || {}; if ((AUTO.lap[lk] = (AUTO.lap[lk] || 0) + 1) > 6) { T.mayLyDo = 'đã chọn "' + tmClean(best.c.text) + '" 6 lần'; return undefined; }
    alog('🎲 ' + tmClean(job.ten) + ': chọn "' + tmClean(best.c.text) + '" (thành ' + best.pc + '%, một phần ' + Math.round(best.p.mot * 100) + '%, bại ' + Math.round(best.p.bai * 100) + '% · ngưỡng ' + ng + '%).');
    AUTO.mayTran = { id: v.id, nam: safe(() => runNow()?.nam, 0) || 0 };   /* tm3: nhớ để trận sinh ra từ lựa chọn này thì đánh luôn */
    g.choose(best.c.index); return 600; }
  function tongEncounter(v, ch, r, g) {
    const T = AUTO.tm || (tongReset(r), AUTO.tm); const ctx = ctxNow(); if (!ctx) return undefined;
    if (T.giao && v.id === T.giao.id) { const w = tmGiaoEnc(v, ch, r, g, T); if (w !== undefined) return w; }   /* tm4-1245: tông giao trong sơn môn */
    // A. Sự kiện của việc đang làm (node việc, đi sứ, hộ tống): ưu tiên giao chiến trong màu cho phép, không bấm rút lui (rút là hỏng việc)
    if (!tmBoard(v, r)) {
      const job = safe(() => fn('world/bounty', 'viecDangLam')(ctx), null);
      if (T.vuaMo) { T.vuaMo = false; if (!job) { alog('⚠ Mở điện nhưng game mở "' + tmClean(v.ten || v.id) + '" (chờ: ' + String((r.active && r.active.waiting && r.active.waiting.kind) || v.waiting || 'không') + ').'); return tmDung('Mở Điện nhiệm vụ nhưng không nhận ra màn bảng. Gõ __HTT_TM() trong F12 → Console rồi gửi kết quả để sửa mod.', false, 'tmKet'); } }
      if (!job) return undefined;   // sự kiện khác giữa đường: luật chung của Tự săn
      return tmBuoc(v, ch, job, g);
    }
    return tongBang(v, ch, r, g, T, ctx);
  }
  /* các bước trong sự kiện của việc: ưu tiên giao chiến trong màu cho phép, không bấm rút lui (rút là hỏng việc) */
  function tmBuoc(v, ch, job, g) { const T = AUTO.tm; {
      const fight = ch.filter((c) => c.risk && allowed(c.risk.level)).sort((p, q) => MUC_BAC[p.risk.level] - MUC_BAC[q.risk.level])[0];
      if (fight) { alog('⚔ ' + tmClean(job.ten) + ': ' + tmClean(fight.text) + ' (' + mucTen(fight.risk.level) + ').'); g.choose(fight.index); return 600; }
      if (ch.length && ch.every((c) => c.risk)) { const any = ch[0]; return tmDung('Việc "' + tmClean(job.ten) + '": địch ở mức ' + mucTen(any.risk.level) + ', ngoài màu cho phép. Mod không đánh.', false, 'tmManh'); }
      const may = tmMayRui(v, ch, job, g); if (may !== undefined) return may;   /* tm3: lựa chọn may rủi theo ngưỡng tỉ lệ thành */
      const k = chonHeLo(v, ch.filter((c) => !c.thoat)); if (k) { const lk = 'tm|' + v.id + '|' + k.c.index; AUTO.lap = AUTO.lap || {}; if ((AUTO.lap[lk] = (AUTO.lap[lk] || 0) + 1) <= 6) { alog('🔮 ' + tmClean(job.ten) + ': chọn "' + tmClean(k.c.text) + '" (' + k.why + ').'); g.choose(k.c.index); return 600; } }
      return tmDung('Việc "' + tmClean(job.ten) + '": lựa chọn chưa rõ lợi hại' + (T.mayLyDo ? ' (' + T.mayLyDo + ')' : '') + '. Mời đạo hữu tự chọn, xong mod làm tiếp.');
    } }
  function tongBang(v, ch, r, g, T, ctx) {
    // B. Màn bảng Điện nhiệm vụ đang mở
    T.vuaMo = false; T.moBang = 0;
    const nv = r.nhanVat; const me = Number(nv.canhGioi) || 0; const du = CFG.tm.uuTienTongGiao ? tmDuty(r) : null;
    const dongBang = (why) => { if (++T.dong > 3) return tmDung('Không đóng được màn bảng Điện nhiệm vụ. Mời đạo hữu đóng tay rồi bấm Chạy lại.', false, 'tmKet');
      alog('📕 Đóng bảng: ' + why); if (typeof g.resume === 'function') g.resume(null); else g.closeEncounter(); return 600; };
    if (tmViec(r).length) return dongBang('đã có việc, đi làm.');
    T.dong = 0;
    const toiDa = Number(CFG.tm.toiDa) || 20;
    if (CFG.tm.bang && T.n < toiDa) {
      const offers = (safe(() => r.noiChon[r.viTri].treoThuong.viec, null) || []).filter(Boolean); const taken = new Set((r.viecNhan || []).map((x) => x.id));
      const BR = fn('world/bounty', 'bountyRealm'); const lech = Number(CFG.tm.lechMax) || 0;
      const dg = du && du.kind === 'bounty' ? tmDutyGap(ctx, du) : null; const lechDu = dg !== null && CFG.tm.giaoVuotLech ? Math.max(lech, dg) : lech;   /* tm4-1245: việc tông giao được vượt "Việc khó nhất" tới đúng mức tông đòi */
      const L = [];
      for (const o of offers) { if (taken.has(o.id)) continue; if (r.truyDuoi && o.slot !== r.viTri) continue;   /* tm3-1915: đang bị truy đuổi thì chỉ nhận việc ngay trong sơn môn */ const err = tmLaNgoaiVu(o);
        if (err && !(o.kind === 'envoy' ? CFG.tm.diSu : CFG.tm.hoTong)) continue;
        const cg = err ? null : safe(() => BR(ctx, r, o), null); const gap = cg === null || cg === undefined ? null : cg - me;
        const tinh = du && ((du.kind === 'bounty' && !err && o.congHien && gap !== null && gap >= dg) || (du.kind === 'errand' && err));   /* việc này xong được tính cho tông giao */
        if (!err && (gap === null || gap > (tinh ? lechDu : lech))) continue;
        const y = travelY(ctx, o.slot); if (y === null || y > (Number(o.han) || 3) * (tinh ? 0.85 : 0.6)) continue;   // đường đi không quá 60% hạn (việc tính tông giao: 85%)
        let d = (Number(o.congHien) || 0) / (y + 0.5);
        if (gap !== null && gap > 0) d *= Math.pow(1 - Math.min(100, Math.max(0, Number(CFG.tm.phatKho) || 0)) / 100, gap);   /* tm3 (Huy): việc càng khó hơn mình càng bị trừ điểm, mỗi cảnh giới chênh trừ phatKho% */
        if (tinh) d += 1e6;
        L.push({ o, err, gap, y, d }); }
      if (dg !== null && dg > lech && !T.baoGap) { T.baoGap = true; alog(CFG.tm.giaoVuotLech ? '📋 Tông giao cần việc địch cao hơn ' + dg + ' cảnh giới: chỉ riêng việc tính cho tông giao được nhận vượt "Việc khó nhất". Trận vẫn theo màu cho phép và dự đoán thắng.' : '⚠ Việc tông giao cần việc địch cao hơn ' + dg + ' cảnh giới, vượt "Việc khó nhất": bật "Tông giao được vượt độ khó" hoặc nâng độ khó nếu muốn mod lo phần này.'); }
      L.sort((a, b) => b.d - a.d); const best = L[0];
      if (best && typeof g.nhanViec === 'function') { const o = best.o; T.n++;
        alog('📜 Nhận việc ' + T.n + ': ' + tmClean(o.ten) + ' ở ' + placeName(ctx, o.slot) + (best.err ? ' (ngoại vụ)' : ' (địch ' + (best.gap > 0 ? '+' : '') + best.gap + ' cảnh giới)') + (o.congHien ? ', ' + num(o.congHien) + ' cống hiến' : '') + (best.d >= 1e6 ? ' · tính cho việc tông giao' : '') + '.');
        g.nhanViec(o.id); return 700; } }
    if (CFG.tm.thuongTruc && T.tt < (Number(CFG.tm.thuongTrucMax) || 0) && typeof g.lamViecThuongTruc === 'function') {
      const c = (v.thuongTruc || []).find((x) => x && x.available && !x.xacNhan && !(x.vat || []).length && !x.risk);
      if (c) { T.tt++; alog('🧹 Việc thường trực ' + T.tt + ': ' + tmClean(c.text) + '.'); g.lamViecThuongTruc(c.index); return 800; } }
    const why = T.n >= toiDa ? 'Đã nhận đủ ' + T.n + ' việc theo cài đặt.' : 'Hết việc vừa sức trên bảng' + (CFG.tm.thuongTruc ? ' và hết lượt việc thường trực' : '') + '. Bảng tự làm mới sau mỗi năm.';
    return tmDung(why, false, 'tmHet');
  }

  // Dò cho bản sửa: gõ __HTT_TM() trong F12 → Console, chép kết quả gửi người sửa mod
  safe(() => { window.__HTT_THU_MAY = (on) => { AUTO.mayThu = !!on; AUTO.mayTran = null; return AUTO.mayThu; }; });   /* tm3: công cụ thử, mặc định tắt */
  safe(() => { window.__HTT_TM = () => { const r = runNow(); const cx = ctxNow(); const g = G(); if (!r) return 'chưa vào kiếp';
    const ev = safe(() => g.encounterView(), null);
    return { mode: AUTO.mode, on: AUTO.on, why: AUTO.why, tm: AUTO.tm, sect: r.tongMon && { slot: r.tongMon.slot, capBac: r.tongMon.capBac, duty: r.tongMon.duty }, viTri: r.viTri, oNoi: r.oNoi,
      dien: safe(() => tmDien(cx), null), giao: { gap: safe(() => r.tongMon.duty && tmDutyGap(cx, r.tongMon.duty), null), don: safe(() => fn('progress/tong_mon', 'sectOrder')(cx), null), dang: AUTO.tm && AUTO.tm.giao, lyDo: AUTO.tm && AUTO.tm.giaoLyDo, bo: AUTO.tm && AUTO.tm.giaoBo,
        viecNui: safe(() => htViecHere(cx).filter((h) => tmEncCo(cx, h.id, /nghia_vu_dem|don_tong/) || h.id === 'ev.tran_thu').map((h) => h.id), null) }, hoatDong: safe(() => htViecHere(cx).map((h) => ({ id: h.id, ten: h.ten })), null),
      waiting: r.active && r.active.waiting && r.active.waiting.kind, view: ev && { id: ev.id, ten: ev.ten, waiting: ev.waiting, done: ev.done, choices: (ev.choices || []).map((c) => ({ i: c.index, t: tmClean(c.text), ok: c.available, risk: c.risk && c.risk.level })), thuongTruc: ev.thuongTruc && ev.thuongTruc.map((c) => ({ i: c.index, t: tmClean(c.text), ok: c.available })) },
      bang: safe(() => (r.noiChon?.[r.viTri]?.treoThuong?.viec || []).map((o) => ({ id: o.id, ten: tmClean(o.ten), slot: o.slot, kind: o.kind, congHien: o.congHien, han: o.han })), null),
      viecNhan: (r.viecNhan || []).map((v) => ({ id: v.id, ten: tmClean(v.ten), slot: v.slot, kind: v.kind, tuNoi: v.tuNoi, het: v.hetHanNam, giver: v.giver })),
      log: (AUTO.log || []).slice(0, 15).map((x) => x.t) }; }; });
/*@HET tu_tong*/
/*@KHOI tu_cd v1*/
  // ═════ TỰ CƠ DUYÊN (tm3, Huy): đi làm cơ duyên đang có (sổ Hẹn của mod: cơ duyên đã biết, sắp tắt, dịp của game) ═════
  // Chạy chung bộ máy Tự săn (AUTO.mode = 'cd'): trận, bỏ chạy, ăn đan, điều kiện dừng như Tự săn; lựa chọn may rủi theo ngưỡng của Tự tông vụ.
  // Chỉ nhận cơ duyên: có chỗ, đi kịp trước khi hết (còn dư 10%), việc ở nơi đó game không khóa. Không bấm rút lui trong sự kiện của cơ duyên (rút là mất).
  const CD = { xong: {}, muc: null, dang: null, vao: {}, bo: {} };
  function cdReset() { CD.xong = {}; CD.muc = null; CD.dang = null; CD.vao = {}; CD.bo = {}; }
  const cdKey = (e) => e.key || ('n|' + e.slot + '|' + Math.round((e.hen || 0) * 10));
  /* việc của cơ duyên ở một nơi: đọc bằng viewPlace của game trên bản sao kiếp (như mục Bí cảnh) */
  function cdViec(ctx, e) { const vp = fn('encounter/director', 'viewPlace'); const run = safe(() => structuredClone(ctx.run), null); if (!vp || !run) return { hd: [], node: null };
    run.viTri = e.slot; run.oNoi = e.slot; const v = safe(() => vp({ ...ctx, run }), null); const hd = (v && v.hoatDong) || [];
    const evId = e.ev || (e.key && /^opportunity:/.test(e.key) ? e.key.split(':').slice(2).join(':') : null); const node = safe(() => ctx.run.nodes?.[e.slot]?.encounter, null) || null;
    let h = hd.find((x) => evId && (x.id === evId || String(x.id).startsWith(evId))) || hd.find((x) => node && x.id === node) || null;
    if (!h && e.loai2 === 'bc') h = hd.find((x) => /bi_?canh|realm|vao_?bi/i.test(String(x.id)) || /bí cảnh/i.test(String(x.ten || ''))) || null;   /* việc vào bí cảnh */
    return { hd, h, node: e.loai2 === 'bc' ? null : node, evId }; }
  /* nguồn thêm (tm3, Huy): dị bảo đang mở / chờ sẵn / ghé là chắc có; bí cảnh đang mở, hợp cảnh giới, chưa vào kỳ này */
  function cdNguonThem(ctx) { const nam = ctx.run.nam; const out = [];
    if (CFG.cd.diBao) for (const row of safe(() => buildRelics(ctx), []) || []) { if (row.have || row.held || row.taken) continue;
      for (const pl of row.places) if (['dang_mo', 'cho_san', 'chac'].includes(pl.st) && (pl.known || CFG.cd.chuaBiet)) out.push({ ten: 'Dị bảo ' + row.ten, slot: pl.slot, hen: pl.until || nam + 50, key: 'db|' + pl.enc + '|' + pl.slot, ev: pl.enc, loai: 'co_duyen', loai2: 'db', st: pl.st, biet: true }); }
    if (CFG.cd.biCanh) for (const x of safe(() => bcList(ctx), []) || []) { if (!x.open || x.entered || x.hop !== true) continue;
      out.push({ ten: 'Bí cảnh ' + (placeName(ctx, x.slot) || ''), slot: x.slot, hen: nam + (Number(x.years) > 0 ? Number(x.years) : 1), key: 'bc|' + x.slot + '|' + Math.floor(nam), loai: 'co_duyen', loai2: 'bc', biet: true }); }
    return out; }
  function cdDanhSach(ctx) { const nam = ctx.run.nam; const out = [];
    for (const e of [...(safe(() => buildHen(ctx), []) || []), ...(safe(() => cdNguonThem(ctx), []) || [])]) { if (e.loai !== 'co_duyen' || !e.slot || (!e.biet && !CFG.cd.chuaBiet)) continue; const k = cdKey(e); if (CD.xong[k] || CD.bo[k]) continue;
      const y = travelY(ctx, e.slot); const con = e.hen - nam; let ly = null;
      if (y === null) ly = 'không có đường tới'; else if (y > Number(CFG.cd.duongMax || 3)) ly = 'xa quá ' + CFG.cd.duongMax + ' năm đường'; else if (y > con * 0.9) ly = 'đi không kịp (đường ' + yrs(y) + ', còn ' + yrs(con) + ')';
      const vc = ly ? null : cdViec(ctx, e); if (vc && !vc.h && !vc.node && !(e.loai2 === 'db' && e.st === 'chac') && !(e.loai2 === 'bc')) ly = 'chưa thấy việc để làm ở nơi đó';
      if (!ly && e.loai2 === 'bc' && Number(ctx.run.nhanVat.thuongThe) > 0) ly = 'đang bị thương: không vào bí cảnh';
      if (vc && vc.h && vc.h.lockedReason) ly = 'game khóa: ' + vc.h.lockedReason;
      out.push({ e, k, y, con, ly, vc }); }
    return out.sort((p, q) => (!!p.ly - !!q.ly) || (p.y - q.y) || (p.con - q.con)); }
  function cdStep(r, nv, g) { const ctx = ctxNow(); if (!ctx) return autoStop('Không đọc được bản đồ.');
    if (CD.dang) { CD.xong[CD.dang] = r.nam; if (AUTO.st) AUTO.st.viec = (AUTO.st.viec || 0) + 1; alog('✓ Xong cơ duyên "' + (CD.muc ? CD.muc.e.ten : '') + '".'); CD.dang = null; CD.muc = null; }
    if (CD.muc && (CD.xong[CD.muc.k] || CD.muc.e.hen <= r.nam)) CD.muc = null;
    if (!CD.muc) { const L = cdDanhSach(ctx).filter((x) => !x.ly); if (!L.length) return autoStop('Hết cơ duyên đi kịp và làm được. Xem danh sách ở mục Tự cơ duyên (có lý do từng cái bị bỏ).', false, 'cdHet'); CD.muc = L[0];
      alog('🌟 Nhắm cơ duyên "' + L[0].e.ten + '" ở ' + placeName(ctx, L[0].e.slot) + ' (' + yrs(L[0].y) + ' đường, còn ' + yrs(L[0].con) + ').'); }
    const M = CD.muc; const e = M.e; const ten = e.ten;
    if (r.viTri !== e.slot) { const y = travelY(ctx, e.slot); if (y === null || y > e.hen - r.nam) { CD.bo[M.k] = 1; CD.muc = null; alog('↷ Bỏ "' + ten + '": không còn kịp.'); return 300; }
      const blk = safe(() => g.travelBlockReason(e.slot), null); if (blk) { CD.bo[M.k] = 1; CD.muc = null; alog('↷ Bỏ "' + ten + '": ' + blk + '.'); return 300; }
      const sl = safe(() => (typeof r.flags.mon_phai === 'string' ? r.flags.mon_phai : r.tongMon && r.tongMon.slot), null); if (sl === e.slot) { const p = maChanSonMon(ctx, e.slot); if (p) { CD.bo[M.k] = 1; CD.muc = null; alog('↷ Bỏ "' + ten + '": ở sơn môn mà có ' + maPct(p) + ' bị nhìn thấu ma khí (trục xuất).'); return 300; } }   /* tm3: tỉ lệ thật của game */
      alog('🚶 Đi tới ' + placeName(ctx, e.slot) + ' làm "' + ten + '" (' + yrs(y) + ').'); g.travelTo(e.slot); return 700; }
    CD.vao[M.k] = (CD.vao[M.k] || 0) + 1; if (CD.vao[M.k] > 3) { CD.bo[M.k] = 1; CD.muc = null; alog('⚠ "' + ten + '": vào 3 lần không xong, bỏ qua.'); return 300; }
    const vc = cdViec(ctx, e); if (r.oNoi !== r.viTri) safe(() => g.reopenPlace());
    if (e.loai2 === 'bc' && Number(nv.thuongThe) > 0) { CD.bo[M.k] = 1; CD.muc = null; alog('↷ Bỏ ' + ten + ': đang bị thương.'); return 300; }
    if (e.loai2 === 'bc' && vc.h) { CD.xong[M.k] = r.nam; CD.muc = null; AUTO.choTrip = true; alog('🌀 Vào ' + ten + ': trong bí cảnh mod nghỉ, ra là đi cơ duyên tiếp.'); g.chooseActivity(vc.h.id); return 900; }
    if (vc.h && typeof g.chooseActivity === 'function') { CD.dang = M.k; alog('🌟 ' + ten + ': ' + tmClean(vc.h.ten || vc.h.id) + '.'); g.chooseActivity(vc.h.id); return 700; }
    if (vc.node && typeof g.enterNode === 'function') { CD.dang = M.k; alog('🌟 Vào "' + ten + '".'); g.enterNode(e.slot); return 700; }
    if (e.loai2 === 'bc') { CD.bo[M.k] = 1; CD.muc = null; return autoStop('Tới ' + ten + ' nhưng mod không nhận ra nút vào bí cảnh. Đạo hữu tự vào (mod nghỉ trong bí cảnh, ra là đi tiếp), hoặc bấm Chạy lại để đi cơ duyên khác.', false, 'cdBc'); }
    CD.bo[M.k] = 1; CD.muc = null; alog('↷ Tới nơi nhưng không thấy "' + ten + '"' + (e.loai2 === 'db' ? ' (dị bảo chưa hiện lần ghé này)' : ' (có thể đã hết hoặc người khác lấy trước)') + '.'); return 300; }
  /* sự kiện của cơ duyên: lựa chọn có lợi (Hé lộ) > may rủi đủ ngưỡng > trận trong màu cho phép > dừng hỏi. Không bấm rút lui */
  function cdEncounter(v, ch, r, g) { if (!CD.dang) return undefined; const ten = (CD.muc && CD.muc.e.ten) || tmClean(v.ten || v.id);
    const k = chonHeLo(v, ch.filter((c) => !c.thoat)); if (k) { const lk = 'cd|' + v.id + '|' + k.c.index; AUTO.lap = AUTO.lap || {}; if ((AUTO.lap[lk] = (AUTO.lap[lk] || 0) + 1) <= 6) { alog('🔮 ' + ten + ': chọn "' + tmClean(k.c.text) + '" (' + k.why + ').'); g.choose(k.c.index); return 600; } }
    if (!AUTO.tm) tongReset(r); const may = tmMayRui(v, ch, { ten }, g); if (may !== undefined) return may;
    const fight = ch.filter((c) => c.risk && allowed(c.risk.level)).sort((p, q) => MUC_BAC[p.risk.level] - MUC_BAC[q.risk.level])[0];
    if (fight) { alog('⚔ ' + ten + ': ' + tmClean(fight.text) + ' (' + mucTen(fight.risk.level) + ').'); g.choose(fight.index); return 600; }
    if (ch.length && ch.every((c) => c.thoat || c.risk)) { const lui = ch.find((c) => c.thoat && !c.risk && !(c.vat || []).length && !c.xacNhan); if (lui && CFG.cd.luiKhiManh) { alog('↩ ' + ten + ': địch ngoài màu cho phép, rút lui (mất cơ duyên này).'); CD.bo[CD.dang] = 1; g.choose(lui.index); return 600; } }
    return tmDung('Cơ duyên "' + ten + '": lựa chọn chưa rõ lợi hại' + (AUTO.tm && AUTO.tm.mayLyDo ? ' (' + AUTO.tm.mayLyDo + ')' : '') + '. Mời đạo hữu tự chọn, xong mod làm tiếp.'); }
/*@HET tu_cd*/
/*@KHOI luan_hoi v2*/
  // ── Chọn lại tư chất: thử trước bằng hàm tạo kiếp của game trên bản sao (không tốn gì), chỉ gọi newRun đúng 1 lần ──
  const RR = { busy: false, tried: 0, found: null, stop: false, log: [], mau: null, mauBusy: false, vua: null, noi: '' };
  const HE_TEN = { kim: 'Kim', moc: 'Mộc', thuy: 'Thủy', hoa: 'Hỏa', tho: 'Thổ', loi: 'Lôi', bang: 'Băng', phong: 'Phong', am: 'Ám' };
  const lcList = (ctx) => [...(ctx.content.linhCan?.values?.() || [])].sort((x, y) => (y.toc_do || 0) - (x.toc_do || 0));
  /* tm3 (Huy): tốc độ tu luyện lúc vào kiếp, đúng hàm game tocDoTuLuyen (linh căn, thể chất, ngộ tính…). Mẫu ước tính đã tính sẵn ở .td */
  const rrTd = (nv) => { if (nv && typeof nv.td === 'number') return nv.td; const f = fn('character/character', 'tocDoTuLuyen'); if (!f) return null; const ct = safe(() => TT.game.env.content, null) || safe(() => ctxNow().content, null); const v = safe(() => Number(f(nv, ct)), null); return Number.isFinite(v) ? v : null; };
  /* tm3 (Huy): tông môn lúc vào kiếp (run.tongMon do xuất thân). Tên / phái / chính-tà đọc bằng sectInfo của game trên bản đồ hiện tại: chỉ đọc được khi kiếp thử cùng bản đồ (banDo) với kiếp đang chơi */
  const RR_PHAI = { dan: 'đan', am: 'nhạc', kiem: 'kiếm', khi: 'khí', phu: 'phù', tran: 'trận', phat: 'phật', ngu_thu: 'ngự thú', khoi_loi: 'khôi lỗi', the: 'thể', ma: 'ma', thi: 'thi', doc: 'độc cổ', hop_hoan: 'hợp hoan', quy: 'quỷ', hoa_phap: 'hỏa', loi_phap: 'lôi', bang_phap: 'băng', am_sat: 'ám sát' };
  /* theo mã game: kiếp mới vào tông thì ghi run.flags.mon_phai = slot sơn môn (run.tongMon chưa có lúc tạo kiếp); bản đồ (banDo = world.id) dùng chung mọi seed */
  const rrTm = (run) => { const tm = run && run.tongMon; const slot = (run && run.flags && typeof run.flags.mon_phai === 'string' && run.flags.mon_phai) || (tm && tm.slot); if (!slot) return { co: false }; const o = { co: true, slot, ten: (tm && tm.ten) || null, phai: null, ma: null, banDo: run.banDo };
    const c = ctxNow(); if (c) { const c2 = { ...c, run }; const inf = safe(() => C('world/faction').sectInfo(c2, slot), null) || safe(() => C('world/faction').sectInfo(c, slot), null); const p = (inf && inf.place) || safe(() => c.world.info(slot).diaDanh, null); if (p) { o.ten = p.ten || o.ten; o.phai = p.phai || null; o.ma = !!((inf && inf.evil) || p.chinh_ma === 'ma'); } }
    if (o.ma === null && o.ten) { const t = norm(o.ten) + ' '; if (/huyet|ma |quy|sat |u minh|doc |thi |hop hoan/.test(t)) o.ma = true; }
    return o; };
  const rrTmMatch = (tm) => { const R0 = CFG.reroll; const co = R0.tmCo || ''; if (!co) return true; tm = tm || { co: false };
    if (co === 'khong') return !tm.co; if (!tm.co) return false;
    if (R0.tmPhe === 'ma' && tm.ma !== true) return false; if (R0.tmPhe === 'chinh' && tm.ma !== false) return false;
    if ((R0.tmPhai || []).length && !R0.tmPhai.includes(tm.phai)) return false;
    if ((R0.tmTen || []).length && !R0.tmTen.includes(tm.ten)) return false; return true; };
  /* tm3 (Huy): số "Tu luyện … tu vi/năm" game hiện ở bảng Nhân vật = "Bế quan ở đây" (progress/be_quan.chuanBiBeQuan().tuViNam):
     gốc 5 × tốc độ (tocDoTuLuyen, sau nén) × phòng trọ × linh khí nơi đứng. Kiếp thử cùng bản đồ với kiếp đang chơi thì gọi đúng hàm game ở chỗ khởi đầu; khác bản đồ thì chỉ tính được gốc × tốc độ (chưa có hệ số nơi ở) */
  const rrTvn = (run) => { const c = ctxNow(); const be = C('progress/be_quan'); const td = rrTd(run.nhanVat);
    void c; void be;   /* Huy: coi linh khí, phòng trọ nơi ở = ×1, nên không gọi hàm bế quan theo chỗ đứng */
    return { v: td !== null ? 5 * td : null, td, noi: false }; };
  const rrTv = (nv) => { const t = nv && (nv.__tvn || nv.tvn); return t && Number.isFinite(t.v) ? t.v : null; };
  const rrMatch = (nv) => { const R0 = CFG.reroll; const lc = nv.linhCan || {}; const he = lc.he || [];
    if (R0.pham.length && !R0.pham.includes(lc.pham)) return false;
    if (R0.he.length) { const m = R0.heMode;
      if (m === 'du' && !R0.he.every((h) => he.includes(h))) return false;
      if (m === 'chi' && !(he.length && he.every((h) => R0.he.includes(h)))) return false;
      if (m === 'co' && !he.some((h) => R0.he.includes(h))) return false; }
    if (R0.tc.length && !R0.tc.includes(nv.theChat)) return false;
    if (!rrTmMatch(nv.__tm || nv.tm)) return false;
    if (Number(R0.tuMin) > 0) { const tv = rrTv(nv); if (tv === null || tv < Number(R0.tuMin) - 1e-9) return false; }   /* tm3 (Huy): tốc độ tu luyện (hàm game) ≥ số đã nhập; 0 / trống = tắt */
    return true; };
  const rrDesc = (ctx, nv) => { const d = ctx.content.linhCan.get('linh_can.' + nv.linhCan?.pham); const tc = safe(() => ctx.content.theChat.get(nv.theChat), null);
    const td = rrTd(nv); return (d?.ten || nv.linhCan?.pham || '?') + ' (' + (nv.linhCan?.he || []).map((h) => HE_TEN[h] || h).join('–') + ') · ' + (tc?.ten || nv.theChat || '?') + (() => { const t = nv.__tvn || nv.tvn; return t && t.v !== null ? ' · tu luyện ' + num(t.v, 1) + ' tu vi/năm (×' + num(t.td, 2) +  + ')' : (td !== null ? ' · tốc độ ×' + num(td, 2) : ''); })() + (() => { const t = nv.__tm || nv.tm; return t ? (t.co ? ' · 🏯 ' + (t.ten || 'có tông') + (t.ma === true ? ' (ma)' : t.ma === false ? ' (chính)' : '') : ' · không tông') : ''; })(); };
  const rrOpts = () => { const r = runNow(); return r ? { difficulty: r.difficulty, gioiTinh: r.nhanVat.gioiTinh } : { difficulty: CFG.reroll.doKho || 'normal', gioiTinh: CFG.reroll.gioiTinh || 'nam' }; };
  const rrYoung = (r) => !r || (((r.nam - (r.namBatDau ?? r.nam)) <= 1 / 365) && !r.tran);   // chưa vào kiếp, hoặc vào rồi nhưng chưa làm gì (thời gian chưa trôi)
  const rrMake = (kr, opts0) => { const seed = safe(() => kr.newRunSeed(), null) ?? Math.floor(Math.random() * 2 ** 31);
    const run = safe(() => kr.createRun(TT.game.env, structuredClone(TT.state().meta), { ...opts0, seed }), null); if (run) safe(() => { run.nhanVat.__tm = rrTm(run); run.nhanVat.__tvn = rrTvn(run); });
    return run ? { seed, nv: run.nhanVat, opts: { ...opts0, seed } } : null; };
  safe(() => { window.__HTT_RRTM = () => { const kr = C('kernel/run'); const x = rrMake(kr, rrOpts()); const r = runNow(); return x && { tm: x.nv.__tm, xuatThan: x.nv.xuatThan, banDoNay: r && r.banDo, world: Object.keys(TT.core || {}).filter((m) => /world|faction|map|ban_do/i.test(m)) }; }; });
  /* tm3: dò hàm game ra số "Tu luyện … tu vi/năm" ở bảng Nhân vật: gọi thử mọi hàm có tên kiểu tu vi / tu luyện với (nv, content), (ctx), (ctx, {}) và in số ra. __HTT_TUVI(3.9) chỉ giữ kết quả gần 3.9 */
  safe(() => { window.__HTT_TUVI = (gan) => { const c = ctxNow(); if (!c) return 'chưa vào kiếp'; const nv = c.run.nhanVat; const out = {}; const re = /tu_?vi|tuvi|tu_?luyen|tuluyen|cultiv|beQuan|be_quan|retreat|thuNap|hapThu|linhKhi/i;
    const ghi = (k, v) => { if (typeof v === 'number' && Number.isFinite(v)) { if (gan == null || Math.abs(v - gan) < 0.06) out[k] = v; } else if (v && typeof v === 'object') for (const [a, b] of Object.entries(v)) if (typeof b === 'number' && Number.isFinite(b) && (gan == null || Math.abs(b - gan) < 0.06)) out[k + '.' + a] = b; };
    for (const m of Object.keys(TT.core || {})) { const M = TT.core[m] || {}; for (const k of Object.keys(M)) { const f = M[k]; if (typeof f !== 'function' || !re.test(k + ' ' + m) || f.length > 4) continue;
      const sao = () => { const r2 = structuredClone(c.run); return { ...c, run: r2 }; };   /* gọi trên bản sao kiếp, không đụng kiếp thật */
      for (const [nh, mk] of [['(nv,ct)', () => [structuredClone(nv), c.content]], ['(ctx)', () => [sao()]], ['(ctx,{})', () => [sao(), {}]], ['(nv)', () => [structuredClone(nv)]]]) { const args = mk(); let v; try { v = f(...args); } catch (e) { continue; } ghi(m + '.' + k + nh, v); } } }
    return out; }; });
  async function rerollFind(ctx, after) {
    const kr = C('kernel/run'); if (!kr.createRun) { toast('Bản game này thiếu hàm tạo kiếp.'); return; }
    const opts0 = rrOpts(); RR.busy = true; RR.tried = 0; RR.found = null; RR.stop = false; const max = Math.max(1, Math.min(5000, Number(CFG.reroll.toiDa) || 200));
    while (RR.tried < max && !RR.stop) {
      for (let k = 0; k < 6 && RR.tried < max; k++) {
        const x = rrMake(kr, opts0); RR.tried++; CFG.reroll.tong++; if (!x) continue; const ok = rrMatch(x.nv);
        RR.log.unshift({ n: CFG.reroll.tong, t: rrDesc(ctx, x.nv), ok }); if (RR.log.length > 40) RR.log.pop();
        if (ok) { RR.found = { ...x, def: ctx.content.linhCan.get('linh_can.' + x.nv.linhCan?.pham) }; break; }
      }
      if (RR.found) break; safe(after); await tick();
    }
    RR.busy = false; saveCfg(); act('thử tư chất ' + RR.tried + ' lần' + (RR.found ? ', đạt' : '')); safe(after);
    // 3.0.1: đạt yêu cầu mà đang ở kiếp mới chưa làm gì thì tự vào kiếp luôn (giống Trợ Lý), vẫn chỉ gọi newRun đúng 1 lần
    if (RR.found && CFG.reroll.tuVao !== false && rrYoung(runNow()) && !document.querySelector('.mo-dau.chuyen')) { rerollApply(true); safe(after); }   // 4.4: cả khi chưa có kiếp
  }
  // Nới yêu cầu khi chưa đạt: thêm linh căn kế dưới, rồi nới cách xét hệ, rồi bỏ thể chất
  const rrNoi = (ctx) => { const R0 = CFG.reroll; const LC = lcList(ctx).map((x) => x.id.slice(9));
    if (R0.pham.length) { const idx = Math.max(...R0.pham.map((p) => LC.indexOf(p))); const ke = LC.slice(idx + 1).find((p) => !R0.pham.includes(p)); if (ke) { R0.pham.push(ke); saveCfg(); return 'thêm ' + (ctx.content.linhCan.get('linh_can.' + ke)?.ten || ke); } }
    if (R0.he.length && R0.heMode !== 'co') { R0.heMode = 'co'; saveCfg(); return 'hệ: có ít nhất 1'; }
    if (R0.tc.length) { R0.tc = []; saveCfg(); return 'bỏ yêu cầu thể chất'; }
    if (R0.he.length) { R0.he = []; saveCfg(); return 'bỏ yêu cầu hệ'; }
    if ((R0.tmTen || []).length) { R0.tmTen = []; saveCfg(); return 'bỏ yêu cầu tên tông'; }
    if ((R0.tmPhai || []).length) { R0.tmPhai = []; saveCfg(); return 'bỏ yêu cầu phái của tông'; }
    if (R0.tmPhe) { R0.tmPhe = ''; saveCfg(); return 'bỏ yêu cầu chính / ma của tông'; }
    if (Number(R0.tuMin) > 0) { R0.tuMin = 0; saveCfg(); return 'bỏ yêu cầu tốc độ tu luyện'; }
    if (R0.tmCo) { R0.tmCo = ''; saveCfg(); return 'bỏ yêu cầu có / không tông môn'; }
    return ''; };
  // Ước tính tỉ lệ: tạo thử 300 kiếp bằng đúng hàm tạo kiếp của game (trên bản sao, không tốn gì) rồi đếm
  async function rerollSample(ctx, after) {
    const kr = C('kernel/run'); if (!kr.createRun || RR.mauBusy) return; RR.mauBusy = true; const opts0 = rrOpts(); const list = [];
    for (let i = 0; i < 300; i++) { const x = rrMake(kr, opts0); if (x) list.push({ linhCan: x.nv.linhCan, theChat: x.nv.theChat, td: rrTd(x.nv), tvn: x.nv.__tvn, tm: x.nv.__tm }); if (i % 10 === 9) { RR.mau = { list: list.slice(), done: i + 1 }; safe(after); await tick(); } }
    RR.mau = { list, done: 300 }; RR.mauBusy = false; act('ước tính tư chất'); safe(after);
  }
  function rerollApply(tuDong) {
    if (!RR.found) return;
    const f = RR.found; const c = ctxNow() || { content: TT.game.env.content };
    // Màn đầu: KHÔNG tự tạo kiếp (màn mở đầu của game còn chạy sẽ tạo thêm kiếp nữa, làm kẹt giao diện game). Giữ kết quả, chờ người chơi vào game.
    // 4.4: màn đầu / màn Luân Hồi cũng vào kiếp ngay (game tự ẩn màn đầu khi đã có kiếp). Chỉ chặn lúc màn đầu đang chuyển cảnh (game sắp tự tạo kiếp)
    if (!runNow() && document.querySelector('.mo-dau.chuyen')) { toast('Game đang chuyển cảnh, đợi 1–2 giây rồi bấm lại.'); act('chờ chuyển cảnh'); return; }
    const vao = () => { try { const n0 = RR.tried; TT.game.newRun(f.opts); const d = rrDesc(c, f.nv); act('áp tư chất mới');
        const nv2 = safe(() => TT.state().run.nhanVat, null); const khop = nv2 && nv2.theChat === f.nv.theChat && nv2.linhCan?.pham === f.nv.linhCan?.pham && (nv2.linhCan?.he || []).join() === (f.nv.linhCan?.he || []).join();   // 4.4: kiểm tư chất thật khớp bản roll
        if (nv2 && !khop) { toast('Đã vào kiếp nhưng tư chất thật khác bản roll (' + rrDesc(c, nv2) + '). Game có thể vừa đổi cách tạo kiếp, báo Mèo giúp.'); act('roll lệch tư chất'); }
        RR.log.unshift({ n: CFG.reroll.tong, t: '▶ Đã vào kiếp mới: ' + d, ok: true }); RR.vua = { d, n: n0 }; feed('Luân Hồi: vào kiếp với ' + d + ' (thử ' + n0 + ' lần)');
        toast('Đã vào kiếp mới: ' + d + '.'); RR.found = null; CTX_RUN = null; } catch (e) { note(e); toast('Không tạo được kiếp mới: ' + (e.message || e)); } };
    if (tuDong || !runNow()) return vao();   // đã bật "Đạt thì tự vào kiếp", hoặc chưa có kiếp nào để mất: không hỏi lại
    const w = WIN.el; if (w) w.style.display = 'none';
    Promise.resolve(safe(() => TT.ui.confirm({ title: 'Bắt đầu kiếp mới với tư chất này?', text: rrDesc(c, f.nv) + '. Kiếp đang chơi sẽ bị thay bằng kiếp mới (giống bấm Kiếp mới của game).', ok: 'Bắt đầu' }), false)).then((ok) => {
      if (w && WIN.el === w) w.style.display = 'flex'; if (ok) vao(); });
  }
/*@HET luan_hoi*/
/*@KHOI km_tu v1*/
  // tm3 (Huy): bộ giải kinh mạch dùng chung (nút ✨ Tự xếp và Tự xếp tự động) + nhận đồ ma đạo.
  /* Đồ ma đạo, theo đúng mã game (core/character/evilSchool.evilSchoolOf): món có tag thuộc EVIL_SCHOOLS (ma, nghich, thi, quy, doc, hop_hoan)
     hoặc ngu_linh.loai thi / hon. Thêm danh sách tay CFG.kmCam nếu muốn cấm thêm. */
  const MA_SCH = ['ma', 'nghich', 'thi', 'quy', 'doc', 'hop_hoan'];
  const maSchool = (it) => { if (!it) return null; const f = fn('character/evilSchool', 'evilSchoolOf'); if (f) { const v = safe(() => f(it), undefined); if (v !== undefined) return v || null; }
    const tg = Array.isArray(it.tag) ? it.tag : []; const t = MA_SCH.find((x) => x !== 'nghich' && tg.includes(x)) || (tg.includes('nghich') ? 'nghich' : null); if (t) return t;
    const l = it.ngu_linh && it.ngu_linh.loai; return l === 'thi' ? 'thi' : l === 'hon' ? 'quy' : null; };
  const laDoMa = (ct, id) => { if ((CFG.kmCam || []).includes(id)) return true; const it = safe(() => ct.items.get(id), null); return !!maSchool(it); };
  /* Tỉ lệ bị nhìn thấu ma khí khi tới một nơi, đúng hàm của game (G().exposureRisk = world/exposure.detectChance).
     Game chỉ tính đồ ma GẮN TRONG KINH MẠCH (tỉ lệ ô kinh mạch đã thông bị đồ ma chiếm) + tâm ma nếu đã nhập ma đạo, trừ "ẩn tức"; đồ để trong túi không tính.
     Tông ma đạo / nơi không thuộc chính đạo → 0. Ở chính sơn môn của mình mà bị lộ = trục xuất. Mỗi lần tới nơi (đi đường, truyền tống) game gieo xúc xắc một lần. */
  const maRui = (ctx, slot) => { const g = G(); if (g && typeof g.exposureRisk === 'function') { const r = safe(() => g.exposureRisk(slot), null); if (r && typeof r.chance === 'number') return r.chance; }
    const f = fn('world/exposure', 'detectChance'); if (f) { const v = safe(() => f(ctx, slot), null); if (typeof v === 'number') return v; } return null; };
  const MA_TIP = 'Một công tắc chung cho mọi thứ ma đạo. Theo mã game: đồ ma đạo là món có tag ma / nghịch / thi / quỷ / độc / hợp hoan (Huyết Hỏa Châm thuộc loại này); chỉ món GẮN TRONG KINH MẠCH mới tỏa ma khí, để trong túi không sao. Mỗi lần tới một nơi của chính đạo, game gieo xúc xắc nhìn thấu: ở chính sơn môn của mình bị lộ là bị trục xuất. Tắt (mặc định): tự xếp kinh mạch không gắn đồ ma, món đang gắn bị tháo khi xếp lại. Bật: dùng như thường. Dù bật hay tắt, Tự tông vụ vẫn dừng trước khi về sơn môn nếu game báo tỉ lệ lộ > 0 (ở tông ma đạo như Huyết Sát Tông tỉ lệ này là 0).';
  /* tông đang ở là ma đạo (vd Huyết Sát Tông): mang ma khí về núi không sao. Theo phe thế lực của game (factionOverlay.chinhMa), không có thì đoán theo tên tông */
  const tongLaMa = (ctx) => safe(() => { const r = ctx.run; const tm = r.tongMon; if (!tm) return false; const tv = safe(() => G().tongMonView(), null);
    for (const k of [tm.theLuc, tm.faction, tm.factionId, tm.id, tm.key, tv && tv.theLuc, tv && tv.id]) { const o = k && r.factionOverlay && r.factionOverlay[k]; if (o && o.chinhMa) return o.chinhMa === 'ma'; }
    const ten = String((tv && tv.ten) || tm.ten || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/đ/gi, 'd').toLowerCase() + ' ';
    return /huyet|ma |ma$|quy|sat |u minh|doc |thi |hop hoan|am /.test(ten); }, false);
  /* đồ ma đạo đang mang trên người: túi + kinh mạch */
  const maTrenNguoi = (ctx) => { const nv = ctx.run.nhanVat; const ids = new Set((nv.kinhMach?.manh || []).map((p) => p.item)); return [...ids].filter((id) => laDoMa(ctx.content, id)); };   /* game chỉ tính đồ gắn kinh mạch */
  /* về / tới sơn môn có nguy cơ bị trục xuất không: tỉ lệ thật của game nếu đọc được, không thì đoán theo đồ ma đang gắn + tông */
  const maChanSonMon = (ctx, slot) => { const p = maRui(ctx, slot); if (p !== null) return p > 0 ? p : 0; if (CFG.choMa || tongLaMa(ctx)) return 0; return maTrenNguoi(ctx).length ? -1 : 0; };
  const maPct = (p) => p > 0 ? Math.round(p * 100) + '%' : 'chưa rõ';
  /* món thuộc build mục tiêu của kiếp đang chơi (đã mua hoặc sắp mua): không vào 🧹 / 🧩 */
  const buildIds = () => { const B = CFG.kmBuild; return B && B.seed === seedKey() ? [...new Set([...(Array.isArray(B.plan) ? B.plan.map((q) => q && q.item).filter(Boolean) : []), ...(Array.isArray(B.mua) ? B.mua : [])])] : []; };   /* tm3-1645: gồm cả món đã có trong plan (trước chỉ món phải mua → món build trong túi bị đề xuất bán) */
  function donTuiDeXuat(ctx, opt = {}) {
    const nv = ctx.run.nhanVat; const ct = ctx.content; const cg = nv.canhGioi || 0; const K = C('character/kinh_mach'); const tui = nv.tuiDo || {};
    const gan = new Set(boMon(nv).keys());   /* tm4-1115: món trong bất kỳ bộ kinh mạch nào (bộ đang dùng = kinhMach.manh) không bao giờ đề xuất nộp / bán */
    const khoa = new Set([...(nv.lockedItems || []), ...(nv.favoriteItems || nv.yeuThich || []), ...buildIds(), ...(safe(() => [...(mauCua(ctx) || { map: new Map() }).map.keys()], []) || [])]); const watch = new Set(CFG.watch || []);   /* tm3-1645: món build mẫu (cảnh giới này + kế tiếp) cũng không đề xuất bán */   /* tm3: món thuộc build mục tiêu không bao giờ đề xuất bán / nộp */ const loaiThu = new Set((nv.familiars || []).map((f) => f.kind));
    const PHAI = safe(() => [...ct.schools.values()], []) || []; const st = safe(() => fn('character/path', 'styleOf')(nv), null);
    const duongId = CFG.kmDuong && PHAI.some((x) => x.id === CFG.kmDuong) ? CFG.kmDuong : (PHAI.find((x) => x.id === st || x.id === 'school.' + st)?.id || null); const pd = PHAI.find((x) => x.id === duongId) || null;
    const pds = [pd]; if (CFG.kmBoRieng !== false) for (let i = 0; i < boDs(nv).length; i++) { const d2 = boHuong(i).duong; const x2 = d2 && PHAI.find((x) => x.id === d2); if (x2 && !pds.includes(x2)) pds.push(x2); }   /* tm4-1115: món hợp đường tu của bộ nào cũng giữ */
    const tagD = new Set(pds.filter(Boolean).flatMap((x) => (x.loc && x.loc.tag) || [])); const tagKhac = new Map(); for (const x of PHAI) if (!pds.includes(x)) for (const t of (x.loc && x.loc.tag) || []) if (!tagD.has(t)) tagKhac.set(t, x.ten || x.id);
    const he = (nv.linhCan && nv.linhCan.he) || []; const out = [];
    for (const [id, n] of Object.entries(tui)) { if (!(n > 0) || gan.has(id) || khoa.has(id) || watch.has(id) || id === nv.natal?.item || (!opt.tatCa && (CFG.donBo || {})[id])) continue; const it = ct.items.get(id); if (!it) continue;
      if (it.loai === 'dan_duoc' || it.loai === 'dan' || /dan/.test(String(it.loai)) || it.tu_luyen || it.dot_pha || it.thuoc || it.chua_thuong) continue;
      if (it.cho_an && (it.cho_an.loai || []).some((k) => loaiThu.has(k))) continue; if (it.loai === 'lenh_bai' || it.nhiem_vu) continue;
      const tg = Array.isArray(it.tag) ? it.tag : []; const icg = it.canh_gioi ?? cg; let ly = null;
      if (safe(() => K.laManh(it), false)) { const dung = tg.some((t) => tagD.has(t)); const khac = tg.map((t) => tagKhac.get(t)).find(Boolean); const heIt = Array.isArray(it.he) ? it.he : [];
        if (dung) continue; if (khac) ly = 'thuộc đường ' + khac + ', không phải đường đang tu'; else if (icg < cg - 1) ly = 'dưới cảnh giới';   /* tm3: bỏ lý do "khác hệ linh căn" (đoán, game vẫn dùng được món khác hệ khi xếp) */ }
      else if (icg < cg - 1) ly = 'dưới cảnh giới, ít dùng tới';
      if (ly) out.push({ id, n, it, ly, nop: it.loai === 'cong_phap' }); }
    out.sort((x, y) => (y.it.gia || 0) * y.n - (x.it.gia || 0) * x.n); out.duong = pds.filter(Boolean).map((x) => x.ten || x.id).join(' / ') || null; return out; }
  /* tm3 (Huy): viền món nên nộp / bán (theo donTuiDeXuat) khi đang mở màn có nút / tab "Nộp" hoặc "Bán" (Tàng Kinh Các, tiệm).
     Viền xám nét đứt + nhãn 🧹, khác bảng màu của Ma Tu Chỉ Nam (đỏ, vàng, xanh, tím). Không sửa chữ của game: chỉ gắn thuộc tính data-htt-don. */
  const VD = { ids: null, ten: null, t: 0, obs: null, raf: 0 };
  function vdCss() { if (document.getElementById('htt-don-css')) return; const st = document.createElement('style'); st.id = 'htt-don-css';
    st.textContent = '[data-htt-don]{outline:3px dashed #6e6e6e !important;outline-offset:-3px}[data-htt-don-rel]{position:relative}[data-htt-don]::after{content:"🧹";position:absolute;bottom:1px;right:1px;font-size:11px;line-height:14px;padding:0 2px;border-radius:3px;background:#6e6e6e;color:#fff;z-index:5;pointer-events:none}'
      + '[data-htt-combo]::after{content:attr(data-htt-combo);position:absolute;top:1px;left:1px;font-size:11px;line-height:14px;padding:0 3px;border-radius:3px;background:#b8860b;color:#fff;z-index:7;pointer-events:none;font-weight:700}[data-htt-mua]{box-shadow:inset 0 0 0 3px #1e8e3e,0 0 6px #1e8e3e !important}[data-htt-mua^="⏳"]{box-shadow:inset 0 0 0 3px #7cbf8a !important}[data-htt-mua^="⏳"]::before{background:#5a9e6a !important}[data-htt-mua]::before{content:attr(data-htt-mua);position:absolute;top:1px;right:1px;font-size:10px;line-height:13px;padding:0 3px;border-radius:3px;background:#1e8e3e;color:#fff;z-index:6;pointer-events:none;font-weight:700}'
      + '[data-htt-loai]{outline:3px dotted #2b6cb0 !important;outline-offset:-3px}[data-htt-loai]::after{content:"🧩";position:absolute;bottom:1px;right:1px;font-size:11px;line-height:14px;padding:0 2px;border-radius:3px;background:#2b6cb0;color:#fff;z-index:5;pointer-events:none}';
    document.head.append(st); }
  function vdXoa(root) { for (const e of (root || document).querySelectorAll('[data-htt-don],[data-htt-loai],[data-htt-mua],[data-htt-combo]')) { e.removeAttribute('data-htt-combo'); e.removeAttribute('data-htt-don'); e.removeAttribute('data-htt-loai'); e.removeAttribute('data-htt-mua'); e.removeAttribute('data-htt-don-rel'); if (e.getAttribute('data-htt-don-tip')) { e.removeAttribute('title'); e.removeAttribute('data-htt-don-tip'); } } }
  function vdQuet() {
    if (CFG.vienDon === false) { vdXoa(); return; }
    if (!VD.ids || Date.now() - VD.t > 3000) { const ctx = ctxNow(); if (!ctx) return; const DS = safe(() => donTuiDeXuat(ctx), []) || []; VD.ids = new Map(DS.map((x) => [x.id, x])); VD.ten = new Map(DS.map((x) => [norm(x.it.ten), x])); VD.t = Date.now(); }
    const TR = manTrade();
    if (TR.length) { vdXoa(); vdCss(); safe(muaQuet); safe(() => danQuet(TR)); for (const m of TR) if (m.kieu !== 'mua' || CFG.vienMua === false) for (const c of m.d.querySelectorAll('[data-htt-chip],[data-htt-ly]')) c.remove();
      if (CFG.vienLoai !== false && KM_LOAI.size) for (const o of document.querySelectorAll('.ui-item-tile')) { if (o.closest('.htt-root,.htt-win,[data-htt-skip]')) continue; const id = tileId(o); if (id && KM_LOAI.has(id) && !buildIds().includes(id)) danVien(o, 'data-htt-loai', '1', '🧩 Tự xếp kinh mạch bỏ ra: ' + KM_LOAI.get(id)); }
      for (const m of TR) if (m.kieu === 'ban') for (const o of m.tiles) { const id = tileId(o); const x = id && VD.ids.get(id); if (!x) continue; o.removeAttribute('data-htt-loai');
        if (o.getAttribute('data-htt-don-tip')) o.removeAttribute('title'); danVien(o, 'data-htt-don', '1', '🧹 Nên ' + (x.nop ? 'nộp / bán' : 'bán') + ': ' + x.ly + (KM_LOAI.has(x.id) ? '\n🧩 Tự xếp kinh mạch bỏ ra: ' + KM_LOAI.get(x.id) : '')); }
      return; }
    const nut = [...document.querySelectorAll('button,[role="tab"],a,div,span')].filter((e) => e.childElementCount === 0 && /^(nộp|bán)$/i.test((e.textContent || '').trim()) && !e.closest('.htt-root,.htt-win,[data-htt-skip]') && !(WIN.el && WIN.el.contains(e)));
    const roots = new Set(); for (const b of nut) { let r = b; for (let i = 0; i < 10 && r.parentElement && r.parentElement !== document.body; i++) { r = r.parentElement; if (r.querySelectorAll('img,[style*="background-image"]').length >= 3) break; } if (r !== document.body) roots.add(r); }
    vdXoa(); vdCss(); safe(muaQuet);
    const nhan = (e) => { let it = null; for (const a of ['data-id', 'data-item', 'data-item-id']) { const v = e.getAttribute(a); if (v) return v; }
      for (const a of ['alt', 'title', 'aria-label']) { const v = e.getAttribute(a); if (v) { const t = norm(String(v).split(/\n| [-·|] /)[0]).replace(/\s*([x×]\s*\d+|\(\d+\))$/, ''); it = VD.tenId && VD.tenId.get(t); if (it) return it; } } return null; };
    if (CFG.vienLoai !== false && KM_LOAI.size) { if (!VD.tenId || VD.tenIdN !== KM_LOAI.size + VD.ids.size) { const c0 = ctxNow(); VD.tenId = new Map(); for (const id of new Set([...KM_LOAI.keys(), ...VD.ids.keys()])) { const t = safe(() => c0.content.items.get(id)?.ten, null); if (t) VD.tenId.set(norm(t), id); } VD.tenIdN = KM_LOAI.size + VD.ids.size; }
      for (const e of document.querySelectorAll('img[alt],[title],[aria-label],[data-id],[data-item],[data-item-id]')) { if (e.getAttribute('data-htt-don-tip') || e.closest('.htt-root,.htt-win,[data-htt-skip]') || (WIN.el && WIN.el.contains(e))) continue;
        const id = nhan(e); if (!id || !KM_LOAI.has(id) || buildIds().includes(id)) continue; const o = /^(IMG|svg|CANVAS|PICTURE)$/i.test(e.tagName) ? e.parentElement : e; if (!o || o.getAttribute('data-htt-loai')) continue;
        o.setAttribute('data-htt-loai', '1'); if (safe(() => getComputedStyle(o).position, 'static') === 'static') o.setAttribute('data-htt-don-rel', '1');
        if (!o.getAttribute('title') || o.getAttribute('data-htt-don-tip')) { o.setAttribute('title', '🧩 Tự xếp kinh mạch bỏ ra: ' + KM_LOAI.get(id)); o.setAttribute('data-htt-don-tip', '1'); } } }
    if (!roots.size || !VD.ids.size) return;
    for (const root of roots) for (const e of root.querySelectorAll('img[alt],[title],[aria-label],[data-id],[data-item],[data-item-id]')) { if (e.getAttribute('data-htt-don-tip')) continue;
      let x = null; for (const a of ['data-id', 'data-item', 'data-item-id']) { const v = e.getAttribute(a); if (v && VD.ids.has(v)) { x = VD.ids.get(v); break; } }
      if (!x) for (const a of ['alt', 'title', 'aria-label']) { const v = e.getAttribute(a); if (v) { x = VD.ten.get(norm(v)) || VD.ten.get(norm(String(v).split(/\n| [-·|] /)[0])) || VD.ten.get(norm(v).replace(/\s*([x×]\s*\d+|\(\d+\))$/, '')); if (x) break; } }
      if (!x) continue; let o = /^(IMG|svg|CANVAS|PICTURE)$/i.test(e.tagName) ? e.parentElement : e; if (!o) continue;
      if (o.getAttribute('data-htt-don')) continue; o.removeAttribute('data-htt-loai'); if (o.getAttribute('data-htt-don-tip')) o.removeAttribute('title'); o.setAttribute('data-htt-don', '1'); if (safe(() => getComputedStyle(o).position, 'static') === 'static') o.setAttribute('data-htt-don-rel', '1');
      if (!o.getAttribute('title') || o.getAttribute('data-htt-don-tip')) { o.setAttribute('title', '🧹 Nên ' + (x.nop ? 'nộp / bán' : 'bán') + ': ' + x.ly + (KM_LOAI.has(x.id) ? '\n🧩 Tự xếp kinh mạch bỏ ra: ' + KM_LOAI.get(x.id) : '')); o.setAttribute('data-htt-don-tip', '1'); } } }
  /* tm3 (Huy): món kinh mạch trong cửa hàng (tab Đổi ở Tàng Kinh Các, tiệm có nút Mua) mạnh hơn đồ đang có không:
     thêm món vào túi giả, chạy bộ giải kinh mạch (cách Nhanh, mục tiêu / đường tu / món nghịch / đồ ma đạo như cài đặt), so với cách xếp tốt nhất bằng đồ hiện có.
     Tính dần trong nền, mỗi món ~0,4 giây; có kết quả thì viền xanh lá + nhãn ⬆x% (box-shadow, không đè viền của Ma Tu Chỉ Nam). */
  /* tm3: ô món của game chỉ có ảnh + giá (không alt / title) → nhận món bằng "dấu vân" ảnh: dựng icon từng món bằng TT.ui.kit.itemIcon (đúng thứ game vẽ), lấy tên tệp ảnh + chữ nhãn (體, 劍…) làm khóa */
  const VAN = { ct: null, m: null, n: 0 };
  const vanTep = (u) => String(u || '').replace(/^url\(["']?|["']?\)$/g, '').split(/[?#]/)[0].split('/').pop();
  function vanCua(node) { const ps = []; const w = (e) => { if (!e || e.nodeType !== 1) return; if (e.tagName === 'IMG') ps.push('i:' + vanTep(e.getAttribute('src')));
      const bg = (e.style && e.style.backgroundImage) || ''; if (/url\(/.test(bg)) ps.push('b:' + vanTep(bg.match(/url\([^)]*\)/)[0]));
      for (const c of e.childNodes) { if (c.nodeType === 3) { const t = c.data.trim(); if (t && !/^[\d.,\s]*(CH|LT|linh thạch)?$/i.test(t)) ps.push('t:' + t); } else w(c); } };
    w(node); return ps.sort().join('|'); }
  function vanMap() { const ct = safe(() => (ctxNow() || { content: TT.game.env.content }).content, null); if (!ct) return null; if (VAN.ct === ct && VAN.m) return VAN.m;
    const m = new Map(); let n = 0; for (const it of ct.items.values()) { const k0 = safe(() => TT.ui.kit.itemIcon({ id: it.id, size: 40 }), null); if (!(k0 instanceof Node)) continue; n++; const k = vanCua(k0); if (!k) continue; if (!m.has(k)) m.set(k, []); m.get(k).push(it.id); }
    VAN.ct = ct; VAN.m = m; VAN.n = n; return m; }
  /* các ô món trong một màn: theo thuộc tính (alt, title, data-id) trước, không có thì theo ô có giá "N CH" + dấu vân ảnh */
  const coAnh = (e) => !!(e.querySelector && e.querySelector('img,svg,canvas,picture,[style*="background-image"]'));
  function oTrongRoot(root, tenMap, ct) { const out = []; const seen = new Set();
    for (const e of root.querySelectorAll('img[alt],[title],[aria-label],[data-id],[data-item],[data-item-id]')) { if (e.getAttribute('data-htt-don-tip') || e.getAttribute('data-mtcn-tip')) continue;
      let id = null; for (const a of ['data-id', 'data-item', 'data-item-id']) { const v = e.getAttribute(a); if (v && ct.items.get(v)) { id = v; break; } }
      if (!id) for (const a of ['alt', 'title', 'aria-label']) { const v = e.getAttribute(a); if (v) { id = tenMap.get(norm(String(v).split(/\n| [-·|] /)[0]).replace(/\s*([x×]\s*\d+|\(\d+\))$/, '')) || null; if (id) break; } }
      if (!id) continue; const o = /^(IMG|svg|CANVAS|PICTURE)$/i.test(e.tagName) ? e.parentElement : e; if (o && !seen.has(o)) { seen.add(o); out.push({ o, ids: [id], cach: 'ten' }); } }
    const VM = safe(vanMap, null); if (!VM) return out;
    const w = document.createTreeWalker(root, NodeFilter.SHOW_TEXT); let n; const gia = [];
    while ((n = w.nextNode())) if (/^\s*[\d.,]+\s*(CH|LT|linh thạch)\s*$/i.test(n.data) && n.parentElement) gia.push(n.parentElement);
    for (const g of gia) { let c = g; for (let i = 0; i < 4 && c.parentElement && c.parentElement !== root; i++) { c = c.parentElement; if (coAnh(c)) break; } if (!coAnh(c) || seen.has(c)) continue;
      const anh = [...c.children].find((x) => coAnh(x) && !x.contains(g)) || c; const ids = VM.get(vanCua(anh)) || VM.get(vanCua(c)); if (!ids) { out.push({ o: anh, ids: [], cach: 'van?' , van: vanCua(anh) }); continue; }
      seen.add(c); out.push({ o: anh, ids, cach: 'van' }); }
    return out; }
  /* tm3: theo mã game, màn mua bán là hộp .ui-trade; tab đang chọn là [role=tab][aria-selected=true] ("Đổi"/"Mua" hoặc "Nộp"/"Bán");
     mỗi ô là .ui-item-tile có aria-label = tên món, và React giữ đúng món (props.it) trên ô → lấy id chắc chắn, không cần đoán ảnh */
  const TEN_IDS = { ct: null, m: null };
  const tenIds = (ct) => { if (TEN_IDS.ct === ct && TEN_IDS.m) return TEN_IDS.m; const m = new Map(); for (const it of ct.items.values()) if (it && it.ten) { const k = norm(it.ten); if (!m.has(k)) m.set(k, []); m.get(k).push(it.id); } TEN_IDS.ct = ct; TEN_IDS.m = m; return m; };
  /* tm3 (Huy: mua xong món biến mất mà viền không theo món): React giữ lại ô cũ cho món khác, và con trỏ fiber trên ô có thể là bản CŨ (alternate) → đọc ra món đã mua.
     Giờ xét cả fiber lẫn alternate, chỉ nhận món có tên khớp aria-label hiện tại của ô (React luôn cập nhật thuộc tính này); không khớp thì tra theo tên. */
  function tileId(o, ok) { const t = o.getAttribute('aria-label'); const ct = safe(() => ctxNow().content, null); const nt = t ? norm(t) : null; let duPhong = null;
    for (const k of Object.keys(o)) if (k.startsWith('__reactFiber$') || k.startsWith('__reactInternalInstance$')) { for (const f0 of [o[k], o[k] && o[k].alternate]) { let f = f0; for (let i = 0; f && i < 6; i++, f = f.return) { const it = f.memoizedProps && f.memoizedProps.it; if (it && typeof it === 'object' && typeof it.id === 'string') { const ten = safe(() => (ct && ct.items.get(it.id) || it).ten, null); if (!nt || (ten && norm(ten) === nt)) return it.id; if (!duPhong) duPhong = it.id; break; } } } }
    if (!nt || !ct) return duPhong; const L = tenIds(ct).get(nt) || []; const L2 = ok ? L.filter((i) => ok.has(i)) : L; return L2[0] || L[0] || duPhong; }
  function manTrade() { const out = []; for (const d of document.querySelectorAll('.ui-trade')) { if (d.closest('.htt-root,.htt-win,[data-htt-skip]')) continue; const tab = d.querySelector('[role="tab"][aria-selected="true"]');
      const lb = tab ? norm((tab.childNodes[0] && tab.childNodes[0].textContent) || tab.textContent) : ''; const kieu = /^(doi|mua)/.test(lb) ? 'mua' : /^(nop|ban)/.test(lb) ? 'ban' : ''; out.push({ d, kieu, tiles: [...d.querySelectorAll('.ui-item-tile')] }); } return out; }
  const danVien = (o, attr, val, tip) => { o.setAttribute(attr, val); if (safe(() => getComputedStyle(o).position, 'static') === 'static') o.setAttribute('data-htt-don-rel', '1'); if (tip && (!o.getAttribute('title') || o.getAttribute('data-htt-don-tip'))) { o.setAttribute('title', tip); o.setAttribute('data-htt-don-tip', '1'); } };
  const MUA = { k: '', base: null, kq: new Map(), q: [], dang: false, ten: null, ct: null, tt: null };
  const muaKhoa = (ctx) => { const nv = ctx.run.nhanVat; const K = C('character/kinh_mach'); const tui = Object.keys(nv.tuiDo || {}).filter((id) => nv.tuiDo[id] > 0 && safe(() => K.laManh(ctx.content.items.get(id)), false)).sort().join(',');
    return seedKey() + '|' + JSON.stringify(nv.kinhMach.manh) + '|' + tui + '|' + nv.canhGioi + '.' + nv.tieuCanhGioi + '|' + [CFG.kmMuc, CFG.kmDuong, CFG.kmNghich, CFG.kmNghichCD, CFG.choMa, CFG.kmThaoMax].join(','); };
  async function muaGiai(ctx, them) { const nv2 = structuredClone(ctx.run.nhanVat); if (them) nv2.tuiDo[them] = Math.max(1, nv2.tuiDo[them] || 0);
    const M = kmMay({ ...ctx, run: { ...ctx.run, nhanVat: nv2 } }, { kieu: 'nhanh' }); if (!M) return null; const R = await M.giai(M.cheNghich === 'tranh', () => {}, 400); return { R, M }; }
  /* tm3 (Huy, bản b): đánh giá món cửa hàng theo đúng luật gắn của game (itemPlaceError / validPlacements):
     so với cách ĐANG gắn; thử gắn vào chỗ trống, hoặc tháo đúng 1 món rồi gắn (món cùng gốc / khác phẩm thì game bắt thay).
     Món mới chưa lĩnh ngộ: game cho 50% lực lúc đầu → tính cả "bây giờ" lẫn "khi đủ lực". Không gợi ý thì ghi lý do. */
  const MUA_MT = { chien: 'Chiến đấu', bequan: 'Bế quan', dotpha: 'Đột phá' };
  /* các tổ hợp k chỉ số trong n (theo thứ tự từ điển), cho k từ kMin tới kMax */
  function* toHop(n, kMin, kMax) { for (let k = kMin; k <= Math.min(kMax, n); k++) { const a = Array.from({ length: k }, (_, i) => i); while (true) { yield a.slice(); let i = k - 1; while (i >= 0 && a[i] === n - k + i) i--; if (i < 0) break; a[i]++; for (let j = i + 1; j < k; j++) a[j] = a[j - 1] + 1; } } }
  const thaoMax = () => Math.max(1, Math.min(4, Math.round(Number(CFG.kmThaoMax) || 2)));
  async function muaThu(ctx, id) {
    const M = kmMay(ctx, { kieu: 'nhanh' }); if (!M) return null; const { K, ct, tinh, diem } = M; const nv = ctx.run.nhanVat; const it = ct.items.get(id); const MTT = MUA_MT[M.mt] || M.mt;
    if (!it) return { tot: false, ly: 'không đọc được món' };
    if (M.camMa(id)) return { tot: false, ly: 'đồ ma đạo, đang tắt "Dùng đồ ma đạo"' };
    const cgCan = safe(() => K.canhGioiDungManh(it), null);
    const thu = structuredClone(nv); thu.tuiDo[id] = Math.max(1, thu.tuiDo[id] || 0); const loi0 = safe(() => K.itemPlaceError(thu, it, id, -1), null);
    if ((typeof cgCan === 'number' && (nv.canhGioi || 0) < cgCan) || (loi0 && /cảnh giới/i.test(loi0))) return { tot: false, ly: 'chưa đủ cảnh giới để gắn' + (typeof cgCan === 'number' ? ' (cần ' + realmName(cgCan, 0) + ')' : ''), cg: cgCan };
    if (loi0 && !/đã có trên kinh mạch/i.test(loi0)) return { tot: false, ly: 'game không cho gắn: ' + loi0 };
    /* tm3 (rà soát): cùng chuẩn với build mục tiêu (Huy chọn "lâu dài thuần"): mốc so sánh và cách gắn thử đều tính như mọi món đã đủ lực; con số lúc mới gắn (50% lực) chỉ ghi thêm để biết */
    const nvF = structuredClone(nv); nvF.kinhMach.mastery = {}; const d0 = diem(tinh(nvF)); const daNgo = new Set(nv.kinhMach.daLinhNgo || []); const moi = !daNgo.has(id) && !!safe(() => K.namLinhNgo(it) > 0, false);
    const mk = (mas) => { const x = structuredClone(nv); x.tuiDo[id] = Math.max(1, x.tuiDo[id] || 0); x.kinhMach.mastery = mas === 1 ? {} : { ...(x.kinhMach.mastery || {}) }; if (moi && mas !== 1) x.kinhMach.mastery[id] = mas; return x; };
    const sim = mk(1); const sim50 = moi ? mk(0) : null; const base = nv.kinhMach.manh.map((q) => ({ ...q })); const ROT = [0, 1, 2, 3];
    let tot = null, coCho = false, t0 = performance.now();
    /* tm3 (Huy hỏi "tháo nhiều món có tăng không"): thử tháo 0, 1 hoặc 2 món đang gắn, gắn món mới vào chỗ tốt nhất, rồi gắn lại các món vừa tháo vào chỗ khác nếu còn vừa và còn lợi.
       Cặp 2 món thử trong tối đa ~0,4 giây mỗi món cửa hàng. */
    for (const q of base) sim.tuiDo[q.item] = Math.max(1, sim.tuiDo[q.item] || 0);   /* món đang gắn coi như về túi khi tháo ra */
    const choTot = (rid) => { let top = null; for (const p of safe(() => K.validPlacements(sim, ct, rid, ROT), []) || []) { sim.kinhMach.manh.push(p); const km = tinh(sim); sim.kinhMach.manh.pop(); const m0 = km && km.manh[km.manh.length - 1]; if (!(m0 && m0.thong)) continue; const s0 = diem(km); if (!top || s0 > top.s) top = { p, s: s0 }; } return top; };
    const thuBo = (boS) => { sim.kinhMach.manh = base.filter((_, k) => !boS.includes(k)).map((q) => ({ ...q })); const top = choTot(id); if (!top) return; coCho = true; sim.kinhMach.manh.push(top.p);
      let cur = top.s; for (const k of boS) { const t2 = choTot(base[k].item); if (t2 && t2.s > cur + 1e-9) { sim.kinhMach.manh.push(t2.p); cur = t2.s; } }
      if (!tot || cur > tot.s) { const km = tinh(sim); tot = { s: cur, cfg: sim.kinhMach.manh.map((q) => ({ ...q })), ng: (km && km.diemNghich) || 0 }; } };
    for (let bo = -1; bo < base.length; bo++) { if (performance.now() - t0 > 30) { await new Promise((ok) => setTimeout(ok, 0)); t0 = performance.now(); } thuBo(bo < 0 ? [] : [bo]); }
    { const N = thaoMax(); const han2 = performance.now() + Math.min(1200, 400 * (N - 1)); /* save kiếp 169: 28 món đang gắn → 378 cặp, không kịp thử hết: xét trước các món góp ít nhất (bỏ ra mất ít điểm nhất) */ const dFull = diem(tinh(sim)); const gop1 = base.map((_, k) => { sim.kinhMach.manh = base.filter((_, j) => j !== k).map((q) => ({ ...q })); return dFull - diem(tinh(sim)); }); const thuTu = base.map((_, k) => k).sort((a1, b1) => gop1[a1] - gop1[b1]); for (const boS0 of toHop(base.length, 2, N)) { const boS = boS0.map((i) => thuTu[i]); if (performance.now() > han2) break; if (performance.now() - t0 > 30) { await new Promise((ok) => setTimeout(ok, 0)); t0 = performance.now(); } thuBo(boS); } }   /* tháo 2…N món (CFG.kmThaoMax), giới hạn thời gian */
    if (!tot) return { tot: false, ly: loi0 && /đã có trên kinh mạch/i.test(loi0) ? 'đã gắn một bản khác của món này, mà thay vào thì không lọt ô' : 'không đặt vừa: hình món không lọt vào ô kinh mạch đã thông, kể cả khi tháo tới ' + thaoMax() + ' món' };
    const cauHinh = tot.cfg; sim.kinhMach.manh = cauHinh.map((q) => ({ ...q })); const kmFull = tinh(sim);
    let dNow = tot.s, kmNow = kmFull; if (sim50) { sim50.kinhMach.manh = cauHinh.map((q) => ({ ...q })); kmNow = tinh(sim50); dNow = diem(kmNow); }
    const den = Math.max(1, Math.abs(d0)); const gNow = (dNow - diem(tinh(nv))) / den, gFull = (tot.s - d0) / den;
    const A0 = M.cs(tinh(nvF) || {}), B1 = M.cs(kmFull || {}); const ds = Object.keys(B1).map((k2) => [k2, (B1[k2] || 0) - (A0[k2] || 0)]).filter(([, d]) => Math.abs(d) >= 0.05).sort((p2, q2) => Math.abs(q2[1]) / (Math.abs(A0[q2[0]]) + 1) - Math.abs(p2[1]) / (Math.abs(A0[p2[0]]) + 1)).slice(0, 3).map(([k2, d]) => k2.toLowerCase() + ' ' + (d >= 0 ? '+' : '') + num(d, 1) + (M.DV[k2] || ''));
    const conGan = new Set(tot.cfg.map((q) => q.item)); const thay = [...new Set(base.map((q) => q.item).filter((x) => !conGan.has(x)))].map((x) => itemName(ctx, x)); const ng0 = (tinh(nv) || {}).diemNghich || 0;
    const r0 = { gain: gNow, full: gFull, ds, thay, mt: MTT, moi, nghich: tot.ng > ng0, cfg: cauHinh.map((q) => ({ ...q })) };
    if (gFull >= 0.01) return { ...r0, tot: true };   /* xét theo lúc đủ lực, như build */   /* mạnh hơn khi đủ lực, lúc đầu yếu hơn */
    return { ...r0, tot: false, ly: 'không mạnh hơn cho mục tiêu ' + MTT + ' (' + (gFull >= 0 ? '+' : '') + Math.round(gFull * 1000) / 10 + '%' + (moi ? ' kể cả khi đủ lực' : '') + ')' + (tot.ng > ng0 ? '; còn gây nghịch kinh mạch' : '') + (ds.length ? ' · ' + ds.join(', ') : '') };
  }
  /* tm3 (Huy): combo = xếp kinh mạch lý tưởng với túi giả gồm đồ đang có + các món cửa hàng (tối đa 16 món đáng xét, tính khi đủ lực),
     rồi suy ra nên mua món nào, thứ tự theo phần đóng góp trên mỗi CH / linh thạch. Chạy nền, tối đa ~5 giây, sau khi tính xong từng món lẻ. */
  /* theo mã game (encounter/shop/view.offerView): món bị khóa có lockedReason; lockCode 'short_funds' (thiếu tiền) và 'bag_full' (túi đầy) vẫn coi là mua được.
     Còn lại (cần Chân truyền, cấp bậc, hết hàng, đồ giả…) thì loại khỏi đánh giá. */
  const chanMua = (of) => !!(of && of.lockedReason && of.lockCode !== 'short_funds' && of.lockCode !== 'bag_full');
  const comboKhoa = () => MUA.k + '|' + ((MUA.sv && MUA.sv.offers) || []).map((o) => o.itemId).sort().join(',');
  /* tm3 (Huy, chống vòng lặp mua): chốt một BUILD MỤC TIÊU (CFG.kmBuild: cách gắn lý tưởng + danh sách món cần mua), lưu theo kiếp / cảnh giới / mục tiêu.
     Mỗi lần tính lại, túi giả gồm đồ đang có + món cửa hàng này + món còn thiếu của build (kể cả ở cửa hàng khác). Build mới chỉ thay build cũ khi mạnh hơn > 10%.
     Mọi gợi ý chỉ hướng về build: món không nằm trong build thì không viền, kể cả khi lẻ nó mạnh hơn. Lên đại cảnh giới / đổi mục tiêu thì lập build mới. */
  /* tm3: nhớ hàng mua được ở mọi cửa hàng đã mở trong kiếp này (CFG.kmShops), để build mục tiêu xét cả món ở nơi khác */
  /* tm3 (Huy: không tính gánh hàng rong): tiệm dạng sự kiện ngẫu nhiên (mã ev.*, biến cố, treo thưởng, không phải tiện ích cố định của nơi) không đến theo ý được → bỏ khỏi dự đoán, nhớ tiệm, build */
  const shopNgauNhien = (u) => !u || /hang_rong|dau_gia|du_dan_su/.test(String(u.id || '')) || !!(u.limits && u.limits.hoi_chieu_nam) || !!u.bien_co || !!u.treo_thuong;   /* mọi tiệm đều mã ev.*; tiệm sự kiện = có hồi chiêu (gánh hàng rong, chợ âm, chợ đêm…), đấu giá, đan sư rong */
  function shopNho(sv) { if (!sv || !sv.offers) return; { const c0 = ctxNow(); const u0 = safe(() => c0.content.encounters.get(sv.encounterId), null); if (/hang_rong|dau_gia|du_dan_su/.test(String(sv.encounterId || '')) || (u0 && shopNgauNhien(u0))) return; } const sk = seedKey(); if (!CFG.kmShops || CFG.kmShops.seed !== sk) CFG.kmShops = { seed: sk, ds: {} };
    const key = String(sv.place || '') + '|' + String(sv.title || ''); const of = {}; for (const o of sv.offers) if (!chanMua(o) && o.itemId) of[o.itemId] = o.unitPrice || 0;
    const cu = CFG.kmShops.ds[key]; const r0 = runNow(); const moi = { ten: (sv.title || 'Cửa hàng') + (sv.place && sv.place !== sv.title ? ' · ' + sv.place : ''), dv: sv.currency === 'cong_hien' ? 'CH' : 'linh thạch', of, slot: safe(() => (r0.active && r0.active.slot) || r0.viTri, null), nam: safe(() => Math.floor(r0.nam), null) };
    if (cu && JSON.stringify(cu.of) === JSON.stringify(of) && cu.slot) return; CFG.kmShops.ds[key] = moi; const ks = Object.keys(CFG.kmShops.ds); if (ks.length > 8) delete CFG.kmShops.ds[ks[0]]; saveCfg(); }
  /* tm3 (Huy: hàng ở tiệm chưa mở): theo mã game (encounter/shop/market.shelfStock), kệ mỗi tiệm sinh tất định từ seed kiếp | nơi | mã tiệm | năm (đổi mỗi năm).
     Mod tính kệ của mọi tiệm ở các nơi đã đi qua (run.noiChon), tiệm nào có ở nơi nào theo encounter/director.matchesPlace. Chỉ đúng trong năm hiện tại; giá là ước (giá gốc món × hệ số kệ),
     điều kiện khóa (Chân truyền, cấp bậc…) chưa biết tới khi vào tiệm. Không gồm Tàng Kinh Các / bảo khố tông môn (đi đường riêng). Tắt bằng CFG.kmDuDoan. Dò: __HTT_KE(). */
  const KE = { k: '', ds: [], loi: '' };
  function keDuDoan(ctx) { if (!ctx) return []; const r = ctx.run; const k = seedKey() + '|' + Math.floor(r.nam || 0) + '|' + Object.keys(r.noiChon || {}).length + '|' + JSON.stringify(CFG.kmGiaHs || {}); if (KE.k === k) return KE.ds;
    const kN = khoHam('encounter/shop/market', 'shelfStock'), Gl = khoHam('encounter/director', 'matchesPlace'), laKho = khoHam('encounter/shop/policy', 'isSectTreasury');
    const ds = []; KE.loi = !kN ? 'thiếu hàm shelfStock' : !Gl ? 'thiếu hàm matchesPlace' : '';
    if (kN && Gl) { const shops = [...ctx.content.encounters.values()].filter((u) => u && u.kind === 'cua_hang' && !shopNgauNhien(u) && ((Array.isArray(u.ke_hang) && u.ke_hang.length) || (u.choices || []).some((c) => (c.effects || []).some((ef) => ef && ef.mua))) && !u.an && !u.mat_bi && !/tang_kinh|bao_kho|kho_tong|tong_mon/.test(String(u.id || '')) && !u.tong_mon);   /* tm3-2030: không gọi isSectTreasury nữa (game tự ghi lỗi 'flags' kể cả khi mod bắt lỗi) */   /* tm3-1915: lỗi 'flags' c=42 đến từ đây (safe ghi sổ lỗi) */
      for (const slot of Object.keys(r.noiChon || {}).slice(0, 60)) for (const u of shops) { let hop = false; try { hop = !!Gl(ctx, u, slot); } catch (e) { hop = false; } if (!hop) continue;   /* test 13:27: vài tiệm làm matchesPlace ném lỗi (thiếu flags) → bỏ qua lặng lẽ, không ghi log */
        let ke = null; try { ke = kN(ctx, u.id, slot); } catch (e) { ke = null; } ke = Array.isArray(ke) ? ke.slice() : [];
        /* test 13:27: kệ dự đoán khớp 100%, nhưng thiếu hàng cố định của tiệm (choices có hiệu ứng mua, như game shopItemsAt) */
        const coDinh = new Set(ke.map((x) => x.itemId)); for (const c of u.choices || []) for (const ef of c.effects || []) { const mu = ef && ef.mua; const id = typeof mu === 'string' ? mu : mu && typeof mu === 'object' ? mu.id : null; if (typeof id === 'string' && ctx.content.items.has(id) && !coDinh.has(id)) { coDinh.add(id); ke.push({ itemId: id, priceFactor: (mu && typeof mu === 'object' && mu.giam) || 1, coDinh: true }); } }
        if (!ke.length) continue;
        ds.push({ slot, shop: u.id, ten: (safe(() => String(u.ten || '').replace(/\{[^}]*\}/g, '').trim(), '') || 'Tiệm') + ' · ' + placeName(ctx, slot), nam: Math.floor(r.nam || 0), mon: ke.map((x) => { const goc = (Number(ctx.content.items.get(x.itemId)?.gia) || 0) * (Number(x.priceFactor) || 1); const HS = CFG.kmGiaHs || {}; const thay = (CFG.kmGiaThay || {})[x.itemId]; return { id: x.itemId, goc, pf: Number(x.priceFactor) || 1, thay: !!(thay && thay.seed === seedKey()), gia: thay && thay.seed === seedKey() ? thay.gia : Math.round(goc * (Number(HS[u.id]) || Number(HS._) || 1)) }; })   /* tm3-1930: đã thấy giá thật của món ở tiệm nào thì dùng giá đó */ }); } }   /* tm3-1915: giá ước × hệ số học từ giá thật (CFG.kmGiaHs theo tiệm, _ = trung bình) */
    KE.k = k; KE.ds = ds; return ds; }
  /* tm3 (Huy: chỉ dự đoán trong phạm vi đến mua được): bỏ tiệm bị chặn đường (travelBlockReason) và tiệm xa hơn hạn đi.
     Hạn mặc định = phần còn lại của năm (kệ đổi khi sang năm mới, đến muộn thì hàng đã khác); CFG.kmDuDoanXa > 0 thì dùng số năm đó (tối đa vẫn là hết năm). */
  const keHan = (ctx) => { const con = Math.max(0, Math.floor(ctx.run.nam) + 1 - ctx.run.nam); const x = Number(CFG.kmDuDoanXa) || 0; return x > 0 ? Math.min(x, con) : con; };
  function keToi(ctx) { if (!ctx) return []; const han = keHan(ctx); const out = [];
    for (const x of safe(() => keDuDoan(ctx), []) || []) { const y = x.slot === ctx.run.viTri ? 0 : travelY(ctx, x.slot); if (y === null || y === undefined || y > han) continue; if (x.slot !== ctx.run.viTri && safe(() => G().travelBlockReason(x.slot), null)) continue; out.push({ ...x, y }); }
    return out; }
  /* tm3 (Huy: "ở cửa hàng khác thì sao biết đường đi"): nơi mua tốt nhất của 1 món = tiệm đã thấy (CFG.kmShops) hoặc tiệm dự đoán; ưu tiên đến kịp trong năm, rồi gần nhất.
     Trả { ten, slot, y (năm đường), gia, dv, loai 'thay'|'du', nam, kip } hoặc null (không còn thấy ở đâu). */
  function nguonMon(ctx, id) { if (!ctx) return null; const han = keHan(ctx); const nam = Math.floor(ctx.run.nam); const L = [];
    for (const x of Object.values((CFG.kmShops && CFG.kmShops.seed === seedKey() && CFG.kmShops.ds) || {})) if (x.of && x.of[id] !== undefined) { if (!x.slot) continue; const y = x.slot === ctx.run.viTri ? 0 : travelY(ctx, x.slot); if (x.slot !== ctx.run.viTri && safe(() => G().travelBlockReason(x.slot), null)) continue; L.push({ ten: x.ten, slot: x.slot, y, gia: x.of[id], dv: x.dv, loai: 'thay', nam: x.nam, kip: x.nam === nam && y !== null && y !== undefined && y <= han }); }
    if (CFG.kmDuDoan !== false) for (const x of safe(() => keDuDoan(ctx), []) || []) for (const m of x.mon) if (m.id === id) { const y = x.slot === ctx.run.viTri ? 0 : travelY(ctx, x.slot); const chan = x.slot !== ctx.run.viTri && !!safe(() => G().travelBlockReason(x.slot), null); if (chan) continue; L.push({ ten: x.ten, slot: x.slot, y, gia: m.gia, thay: m.thay, dv: 'linh thạch (ước)', loai: 'du', nam: x.nam, kip: y !== null && y !== undefined && y <= han }); }
    const L2 = L.filter((x) => x.kip); L2.sort((a1, b1) => ((a1.y ?? 1e9) - (b1.y ?? 1e9)) || (a1.gia - b1.gia)); return L2[0] || null; }   /* Huy: chỉ tiệm tới được (kịp trong năm, có đường, không bị chặn) */
  const nguonTxt = (n) => !n ? 'không còn tiệm nào tới kịp bán món này' : n.ten + (n.loai === 'du' && !n.thay && n.gia ? ' · giá chưa thấy, có thể ' + num(Math.round(n.gia * 0.75)) + '–' + num(Math.round(n.gia * 1.55)) : '') + (n.y !== null && n.y !== undefined ? ' · đi ~' + yrs(n.y) : '') + (n.gia ? ' · ' + (n.loai === 'du' ? '~' : '') + num(n.gia) + ' ' + n.dv : '') + (n.loai === 'du' ? ' · dự đoán năm ' + n.nam : n.nam !== undefined && n.nam !== null ? ' · đã thấy năm ' + n.nam : ' · đã thấy') + '';
  const keIds = (ctx) => CFG.kmDuDoan === false ? [] : [...new Set(safe(() => keToi(ctx), []).flatMap((x) => x.mon.map((m) => m.id)))];
  const shopGia = (id) => { const L = []; for (const x of Object.values((CFG.kmShops && CFG.kmShops.seed === seedKey() && CFG.kmShops.ds) || {})) if (x.of[id] !== undefined) L.push({ gia: x.of[id], ten: x.ten, dv: x.dv }); const that = L.sort((a2, b2) => a2.gia - b2.gia)[0];
    if (that || CFG.kmDuDoan === false) return that || null; const c0 = ctxNow(); const D = []; for (const x of safe(() => keToi(c0), []) || []) for (const m of x.mon) if (m.id === id) D.push({ gia: m.gia, ten: 'dự đoán năm ' + x.nam + ': ' + x.ten + ' (đi ~' + yrs(x.y || 0) + ')', dv: 'linh thạch (ước)', duDoan: true });
    return D.sort((a2, b2) => a2.gia - b2.gia)[0] || null; };
  const SO_TRON = ['①', '②', '③', '④', '⑤', '⑥', '⑦', '⑧', '⑨', '⑩', '⑪', '⑫', '⑬', '⑭', '⑮', '⑯'];
  /* tm3 (Huy, 2026-12-08): BUILD MẪU theo phái × cảnh giới, sinh từ wiki Vạn Kiếp Cẩm Nang 0.3.2 (builds/gen_mau_mod.py → mau-build-mod.json, tài liệu builds/build-duong-tu.md).
     Mỗi giai đoạn (1 LK, 2 TC, 3 KĐ, 4 NA, 5 HT): tối đa 2 tâm pháp tu luyện ('tl'), 3 chiêu ('atk', điểm chiêu là CÔNG THỨC TỰ ĐẶT, không phải của game), 1 hộ thân ('def'), và các món của bộ cộng hưởng ('bo:<tên bộ>').
     Chỉ là ĐỊNH HƯỚNG: mod vẫn lập build / tự xếp theo sức tính thật bằng hàm game. Build mẫu chỉ (1) đưa món mẫu mua được ở tiệm tới được lên đầu danh sách xét (bộ lập build chỉ xét 20 món),
     (2) đánh dấu 📘 ở cửa hàng + build mục tiêu, (3) liệt kê món mục tiêu kể cả ở bảo khố tông (cần cấp bậc) trong mục Kinh mạch. Tắt bằng CFG.kmMau. Chọn tay phái: CFG.kmMauPhai. */
  const BUILD_MAU_NHUNG = {"mau":{"dan":{"1":[["item.long_mach_duong_dan_kinh","tl"],["item.truong_xuan_cong","tl"],["item.phich_lich_dan_lo","atk"],["item.linh_van_dan_binh","atk"],["item.dang_la_thu","atk"]],"2":[["item.linh_van_ngung_dan_quyet","tl"],["item.linh_kiem_dan_tam_kinh","tl"],["item.thien_long_duoc_dinh","atk"],["item.tinh_ta_dan_kiem","atk"],["item.dan_hoa_chi","atk"],["item.bach_thao_huong_nang","def"]],"3":[["item.tu_lien_dan_tam_kinh","tl"],["item.thanh_nang_duoc_kinh","tl"],["item.hoi_lo_luyen_doc_quyet","atk"],["item.tu_kim_dan_lo","atk"],["item.tu_kim_lien_dinh","atk"],["item.dan_ha_bat_diet_kinh","bo:Đan Hà Cửu Chuyển"],["item.ha_tien_te_the_kinh","bo:Đan Hà Cửu Chuyển"],["item.ha_tien_dan_lo","bo:Đan Hà Cửu Chuyển"]],"4":[["item.dan_ha_cuu_chuyen_kinh","tl"],["item.bach_doc_ho_lo","atk"],["item.ngoc_dich_quyet","atk"],["item.thanh_de_truong_xuan_kinh","bo:Trường Xuân Ngọc Dịch"],["item.luu_ly_tien_dang","bo:Trường Xuân Ngọc Dịch"],["item.dan_ha_bat_diet_kinh","bo:Đan Hà Cửu Chuyển"],["item.ha_tien_te_the_kinh","bo:Đan Hà Cửu Chuyển"],["item.ha_tien_dan_lo","bo:Đan Hà Cửu Chuyển"]],"5":[["item.cuu_chuyen_dan_kinh","tl"],["item.tam_muoi_dan_hoa","atk"],["item.bat_quai_dan_lo","atk"]]},"am":{"1":[["item.ngu_am_tam_quyet","tl"],["item.co_lan_ngoc_tieu","atk"],["item.han_nguyet_dich","atk"],["item.thanh_truc_tieu","atk"],["item.bach_nguyet_cam","bo:Bạch Nguyệt Cầm Âm"]],"2":[["item.co_lan_tinh_tam_kinh","tl"],["item.kim_dao_doat_am","atk"],["item.thiet_huyen_ty_ba","atk"],["item.hoa_thien_ti_ba","atk"],["item.bach_nguyet_toai_am","bo:Bạch Nguyệt Cầm Âm"],["item.bach_nguyet_cam","bo:Bạch Nguyệt Cầm Âm"]],"3":[["item.thuy_hac_cam_tam_kinh","tl"],["item.binh_sa_lac_nhan","atk"],["item.tieu_vi_cam","atk"],["item.phuong_minh_khong_hau","atk"]],"4":[["item.hac_le_tieu","atk"],["item.than_chung_mo_co","atk"],["item.quy_loi_co","atk"]],"5":[["item.phuc_hy_cam","atk"],["item.thap_dien_mai_phuc","atk"],["item.minh_ha_chung","atk"]]},"kiem":{"1":[["item.canh_kim_quyet","tl"],["item.bach_tuyet_kiem","atk"],["item.loi_vu_xuyen_van","atk"],["item.trong_nhac_kiem_phap","atk"],["item.thanh_phong_kiem","bo:Phong Sương Kiếm Ý"],["item.thanh_suong_kiem","bo:Phong Sương Kiếm Ý"],["item.lang_phong_quyet","bo:Phong Sương Kiếm Ý"]],"2":[["item.phuong_duc_kiem_tam_kinh","tl"],["item.suong_nhan_ngung_than_kinh","tl"],["item.thuy_hoa_giao_kiem","atk"],["item.thien_ha_kiem","atk"],["item.tu_kim_phi_kiem","atk"]],"3":[["item.thanh_van_duong_kiem_kinh","tl"],["item.bach_long_tran_quan_quyet","tl"],["item.thanh_van_van_kiem_quyet","atk"],["item.thua_anh_kiem","atk"],["item.tan_duong_kiem","atk"],["item.vong_hai_kiem_dien","bo:Thanh Vân Vạn Kiếm"],["item.kinh_loi_kiem","bo:Thanh Vân Vạn Kiếm"]],"4":[["item.kinh_hong_tien_kiem","atk"],["item.ly_hoa_tien_kiem","atk"],["item.tam_kiem_quyet","atk"],["item.thua_anh_kiem","bo:Tử Trúc Kinh Hồng"],["item.tu_truc_kiem_kinh","bo:Tử Trúc Kinh Hồng"],["item.thanh_van_duong_kiem_kinh","bo:Thanh Vân Vạn Kiếm"],["item.vong_hai_kiem_dien","bo:Thanh Vân Vạn Kiếm"],["item.kinh_loi_kiem","bo:Thanh Vân Vạn Kiếm"],["item.thanh_van_van_kiem_quyet","bo:Thanh Vân Vạn Kiếm"],["item.thanh_van_to_kiem","bo:Thanh Vân Vạn Kiếm"]],"5":[["item.vo_minh_kiem","atk"],["item.tru_tien_kiem","atk"],["item.tu_tieu_than_kiem","atk"]]},"khi":{"1":[["item.thanh_nguyet_doan_moc_quyet","tl"],["item.liet_an_tang_phong_quyet","tl"],["item.toi_hoa_chuy","atk"],["item.dung_kim_thu","atk"],["item.toai_giap_loi_toa","atk"]],"2":[["item.kim_suong_luyen_khi_kinh","tl"],["item.le_tinh_hoa_lo_kinh","tl"],["item.kim_suong_pha_thuan_chuy","atk"],["item.lien_hoa_phi_hoan","atk"],["item.luu_lien_doan_giap","atk"],["item.dia_hoa_on_lo_kinh","def"]],"3":[["item.thai_duong_doan_kim_kinh","tl"],["item.doan_hoa_chan_kinh","tl"],["item.thai_duong_kim_luan","atk"],["item.doan_kim_liet_thu","atk"],["item.chung_tinh_cung_nguyet","atk"],["item.khi_linh_bao_giam","def"]],"4":[["item.thien_cong_ngu_khi","atk"],["item.pha_nhac_chuy","atk"],["item.ban_long_thuan","atk"],["item.thien_co_tam_hach","def"]],"5":[["item.khai_vat_chan_kinh","tl"],["item.van_binh_quy_tong","atk"]]},"phu":{"1":[["item.xich_mong_phu_kinh","tl"],["item.minh_kinh_chi_thuy_quyet","tl"],["item.tien_phach_phu_but","atk"],["item.ngu_loi_phu","atk"],["item.xich_viem_phu","atk"]],"2":[["item.bach_mai_han_huong_quyet","tl"],["item.tien_phach_tran_hon_phu","atk"],["item.han_mai_tich_han_phu","atk"],["item.hai_ngan_tran_phu","atk"]],"3":[["item.tien_ngoc_phu_kinh","tl"],["item.bich_ngoc_phu_but","atk"],["item.lien_hoan_moc_phu","atk"],["item.mai_hoa_bao_phu","atk"]],"4":[["item.van_phu_te_phat","atk"],["item.huyen_vu_phu_giap","atk"]],"5":[["item.thai_thuong_phu_kinh","tl"],["item.kim_quang_phu_chieu","atk"]]},"tran":{"1":[["item.cuu_mai_tinh_toa_quyet","tl"],["item.bach_mai_tran_tam_quyet","tl"],["item.tu_huyen_tran_ky","atk"],["item.thuy_mac_ho_tran","atk"],["item.me_vu_tran_ky","atk"],["item.thach_trung_tang_kim_quyet","def"],["item.gia_cat_vu_phien","bo:Gia Cát Bát Môn"]],"2":[["item.tuyet_dao_bang_hoa_kinh","tl"],["item.tinh_phuong_ho_tran","atk"],["item.tu_huyen_me_tran","atk"],["item.me_tung_toa_co_tran","atk"],["item.gia_cat_bat_tran_ban","bo:Gia Cát Bát Môn"],["item.gia_cat_vu_phien","bo:Gia Cát Bát Môn"]],"3":[["item.tan_an_tang_co_kinh","tl"],["item.thien_co_toan_kinh","tl"],["item.pha_cam_tran_ban","atk"],["item.tan_an_tran_ky","atk"],["item.thien_la_loi_tran","atk"],["item.tran_nhac_dinh_hon_kinh","def"]],"4":[["item.thap_phuong_kim_toa","atk"],["item.tran_son_tran_ban","atk"]],"5":[["item.tru_tien_tran_do","atk"],["item.van_loi_thien_lao","atk"],["item.cuu_chau_tran_dia_quyet","atk"]]},"phat":{"1":[["item.huong_hoa_tam_kinh","tl"],["item.dia_tang_tam_kinh","tl"],["item.kim_cuong_chuong","atk"],["item.thiet_tich_truong","atk"],["item.kim_chung_trao","atk"]],"2":[["item.kim_tuyet_thien_kinh","tl"],["item.loi_am_phan_tam_kinh","tl"],["item.hoa_duyen_kim_bat","atk"],["item.kim_cuong_hang_ma_chuong","atk"],["item.van_dao_phuc_ma_chuong","atk"]],"3":[["item.kim_dao_thien_tam_kinh","tl"],["item.bat_nha_tam_kinh","tl"],["item.la_han_kim_chau","atk"],["item.thich_khong_thien_truong","atk"],["item.thich_khong_thien_dinh","atk"],["item.kim_lan_ca_sa","def"],["item.dai_bi_chu","bo:Hàng Ma La Hán"],["item.kim_cuong_bat_hoai_than","bo:Kim Cương Phục Ma"],["item.pham_am_chan_ma_cong","bo:Kim Cương Phục Ma"]],"4":[["item.kim_cuong_luyen_than","tl"],["item.thien_thu_phat_chuong","atk"],["item.hang_ma_kim_xu","atk"],["item.dai_bi_thien_truong","atk"],["item.thich_khong_xa_loi","def"],["item.la_han_kim_chau","bo:Hàng Ma La Hán"],["item.dai_bi_chu","bo:Hàng Ma La Hán"],["item.kim_cuong_bat_hoai_than","bo:Kim Cương Phục Ma"],["item.pham_am_chan_ma_cong","bo:Kim Cương Phục Ma"],["item.thich_khong_thien_dinh","bo:Kim Cương Phục Ma"],["item.thich_khong_thien_truong","bo:Kim Cương Phục Ma"]],"5":[["item.nhu_lai_tang_kinh","tl"],["item.dai_nhat_phat_an","atk"],["item.dai_phan_thien_chung","atk"],["item.bat_diet_kim_than","atk"]]},"ngu_thu":{"1":[["item.hac_van_duong_thu_kinh","tl"],["item.bach_thu_thong_ngu","tl"],["item.ngu_thu_hoan","atk"],["item.vu_yen_xung_tran","atk"],["item.ngu_thu_an","atk"],["item.than_ha_thu_giap","def"]],"2":[["item.kim_dao_muc_thu_kinh","tl"],["item.muc_yeu_kinh","tl"],["item.hac_van_toa_xa_lien","atk"],["item.doan_mai_te_kich","atk"],["item.tich_long_chan_hong","atk"],["item.bach_thu_linh_bai","def"]],"3":[["item.tich_long_ngu_lang_kinh","tl"],["item.van_thu_quy_tong","tl"],["item.khu_yeu_tien","atk"],["item.van_yeu_phien","atk"],["item.khon_yeu_tac","atk"],["item.toa_lang_kim_hoan","def"]],"4":[["item.thu_hoang_chan_kinh","tl"],["item.yeu_hoang_phien","atk"],["item.thu_yeu_vong","atk"]],"5":[["item.van_thu_sinh_hoan","atk"],["item.van_yeu_trieu_lenh","def"]]},"khoi_loi":{"1":[["item.huyen_ti_quyet","tl"],["item.moc_khoi_quyet","tl"],["item.nhiep_hach_thuat","atk"],["item.khoi_loi_ban","atk"],["item.khoi_ti_thoa","atk"]],"2":[["item.ngan_mong_khoi_kinh","tl"],["item.tien_dao_khoi_tam_kinh","tl"],["item.van_co_no","atk"],["item.khu_khoi_thuat","atk"],["item.kim_dao_khu_khoi_lenh","atk"],["item.bach_dao_khoi_lo","def"]],"3":[["item.bach_an_khoi_kinh","tl"],["item.tao_hoa_khoi_kinh","tl"],["item.thien_la_khoi_vong","atk"],["item.van_khoi_trieu_tong","atk"],["item.ngan_ti_khien_hoan","atk"],["item.tien_dao_khoi_hach_lo","def"]],"4":[["item.cuu_chuyen_khoi_dien","tl"],["item.huyen_thiet_khoi_giap","def"]],"5":[["item.thien_co_khoi_kinh","tl"],["item.ho_gia_khoi_ky","atk"]]},"the":{"1":[["item.tien_dan_luyen_the_kinh","tl"],["item.xich_nham_doan_the_quyet","tl"],["item.phuc_ho_quyen","atk"],["item.khai_bi_quyen","atk"],["item.toai_thach_quyen_sao","atk"],["item.bich_truc_bi_giap","def"],["item.ung_trao_cong","bo:Ưng Trảo Thiết Sa"],["item.thiet_sa_chuong","bo:Ưng Trảo Thiết Sa"],["item.hau_tho_quyet","bo:Ưng Trảo Thiết Sa"]],"2":[["item.thuy_ha_luyen_than_kinh","tl"],["item.han_chung_thiet_cot_cong","tl"],["item.phuong_duc_doat_khi","atk"],["item.trieu_am_toai_thach_quyen","atk"],["item.khai_son_chuy","atk"],["item.trieu_khu_co_giap","def"]],"3":[["item.van_vu_tay_cot_kinh","tl"],["item.lac_thien_doan_cot_kinh","tl"],["item.ngao_duong_han_trieu_chuong","atk"],["item.dao_hai_chuy","atk"],["item.tran_nhac_quyen","atk"],["item.van_vu_thoa_y","def"],["item.la_han_kim_chau","bo:Hàng Ma La Hán"],["item.dai_bi_chu","bo:Hàng Ma La Hán"],["item.huyen_vu_tran_hai_kinh","bo:Huyền Vũ Trấn Hải"],["item.huyen_vu_doi_son_quyen","bo:Huyền Vũ Trấn Hải"],["item.cuu_do_hac_thach_khai","bo:Huyền Vũ Trấn Hải"],["item.trieu_am_toai_thach_quyen","bo:Lạc Thiền Triều Âm"],["item.lac_thien_bat_dong_than","bo:Lạc Thiền Triều Âm"],["item.trieu_khu_co_giap","bo:Lạc Thiền Triều Âm"]],"4":[["item.huyen_quy_doan_the","tl"],["item.kim_cuong_luyen_than","tl"],["item.hang_ma_kim_xu","atk"],["item.toai_nhac_quyen","atk"],["item.thai_son_ap_dinh","atk"],["item.huyen_vu_chien_giap","def"],["item.la_han_kim_chau","bo:Hàng Ma La Hán"],["item.dai_bi_chu","bo:Hàng Ma La Hán"],["item.huyen_vu_tran_hai_kinh","bo:Huyền Vũ Trấn Hải"],["item.huyen_vu_doi_son_quyen","bo:Huyền Vũ Trấn Hải"],["item.ngao_duong_han_trieu_chuong","bo:Huyền Vũ Trấn Hải"],["item.huyen_vu_thoai_giap","bo:Huyền Vũ Trấn Hải"],["item.cuu_do_hac_thach_khai","bo:Huyền Vũ Trấn Hải"]],"5":[["item.huyen_vu_chan_kinh","tl"],["item.thai_co_luyen_than","tl"],["item.tran_hai_than_chuy","atk"],["item.khai_thien_quyen","atk"],["item.pha_son_than_quyen","atk"]]},"ma":{"1":[["item.am_sat_quyet","tl"],["item.huyet_ma_nghich_mach","tl"],["item.thuc_huyet_liem","atk"],["item.huyet_anh_chi","atk"],["item.am_cot_kiem","atk"],["item.lang_nha_chuy","bo:Huyết Lang Phệ Nguyệt"],["item.huyet_lang_chuy","bo:Huyết Lang Phệ Nguyệt"],["item.thi_huyet_quyet","bo:Huyết Lang Phệ Nguyệt"]],"2":[["item.ma_ho_thon_sat_kinh","tl"],["item.doat_nguyen_ma_kinh","tl"],["item.doan_sinh_huyet_dao","atk"],["item.huyet_trao_cong","atk"],["item.ma_ho_doat_huyet_trao","atk"],["item.huyet_trieu_quyet","def"]],"3":[["item.tu_la_huyet_kinh","tl"],["item.huyet_ha_ma_kinh","tl"],["item.huyet_mang_kinh","atk"],["item.phe_than_huyet_chuong","atk"],["item.huyet_thu_ma_cong","atk"],["item.bach_thu_huyet_chau","def"],["item.huyet_sat_phan_thien_cong","bo:Huyết Sát Phần Thiên"],["item.thau_thien_huyet_thu","bo:Huyết Sát Phần Thiên"],["item.huyet_nguc_cot_dao","bo:Huyết Sát Phần Thiên"]],"4":[["item.cuu_u_han_ma_kinh","tl"],["item.kim_huyet_ma_kinh","tl"],["item.thi_huyet_ma_thuong","atk"],["item.huyet_lao_ma_cong","atk"],["item.huyet_luong_tran_quan_ky","atk"],["item.huyet_sat_phan_thien_cong","bo:Huyết Sát Phần Thiên"],["item.thau_thien_huyet_thu","bo:Huyết Sát Phần Thiên"],["item.huyet_nguc_cot_dao","bo:Huyết Sát Phần Thiên"]],"5":[["item.thien_ma_chan_kinh","tl"],["item.huyet_tuyen_ma_binh","atk"],["item.tu_la_sat_kiem","atk"],["item.xich_uyen_ma_kiem","atk"]]},"thi":{"1":[["item.u_chung_tran_thi_quyet","tl"],["item.luyen_thi_bi_luc","tl"],["item.thi_cot_tien","atk"],["item.am_thi_trao","atk"],["item.that_tinh_quan_dinh","atk"]],"2":[["item.thi_sat_chan_kinh","tl"],["item.thiet_giap_thi_cong","tl"],["item.duong_thi_quan","atk"],["item.u_chung_khu_thi_lenh","atk"],["item.thi_du_dang","atk"]],"3":[["item.cuu_u_thi_kinh","tl"],["item.han_thi_chuong","atk"],["item.thi_vuong_quyen","atk"],["item.thi_sat_trao","atk"]],"4":[["item.bat_hu_thi_kinh","tl"],["item.thi_vuong_cot_truong","atk"],["item.phi_cuong_trao","atk"],["item.van_thi_doc_vu","atk"]],"5":[["item.bang_thi_cot_kiem","atk"],["item.thi_hong_cong","atk"],["item.cuu_am_thi_quan","def"]]},"doc":{"1":[["item.co_long_hoa_huyet_kinh","tl"],["item.quy_nguyen_doc_kinh","tl"],["item.tho_phong_sao","atk"],["item.thanh_xa_cham","atk"],["item.doc_bi_cong","atk"],["item.bich_lan_doc_cham","bo:Bích Lân Hàm Độc"],["item.ham_doc_chau","bo:Bích Lân Hàm Độc"],["item.thu_co_an","bo:Dưỡng Cổ Phệ Linh"],["item.co_dinh","bo:Dưỡng Cổ Phệ Linh"],["item.duong_co_ung","bo:Dưỡng Cổ Phệ Linh"]],"2":[["item.thien_ngoc_han_tuy_kinh","tl"],["item.doc_co_chan_kinh","tl"],["item.tu_cot_thuc_giap_cong","atk"],["item.hu_cot_ma_trao","atk"],["item.phe_tam_doc_chi","atk"],["item.bach_co_sao","def"],["item.bich_lan_doc_cham","bo:Bích Lân Hàm Độc"],["item.ham_doc_chau","bo:Bích Lân Hàm Độc"]],"3":[["item.thuc_doc_tam_kinh","tl"],["item.co_mau_tam_kinh","tl"],["item.ngu_chuong_huyen_cong","atk"],["item.ngoc_toai_doc_bao","atk"],["item.thien_ngoc_doc_ho","atk"],["item.thien_ngoc_han_tuy_kinh","bo:Thiên Ngọc Hàn Độc"]],"4":[["item.kim_tam_tam_kinh","tl"],["item.van_co_thien_kinh","tl"],["item.doc_long_tho_tuc","atk"],["item.bich_thiem_boi","def"]],"5":[["item.phan_doc_chan_kinh","tl"],["item.hoa_cot_than_chuong","atk"],["item.cuu_doc_thien_la","atk"]]},"hop_hoan":{"1":[["item.thai_chung_an_tinh_quyet","tl"],["item.tinh_hoa_kinh","tl"],["item.lac_anh_cham","atk"],["item.phi_thoa_thuat","atk"],["item.hoi_mau_thuat","atk"]],"2":[["item.am_duong_giao_thai_kinh","tl"],["item.huyen_tan_kinh","tl"],["item.tuy_huong_phong_linh","atk"],["item.thai_chung_doat_tinh","atk"],["item.mi_anh_toa_tam_dao","atk"]],"3":[["item.hong_tran_dao_tam_kinh","tl"],["item.nguyet_hoa_luyen_hinh","tl"],["item.uyen_uong_song_dao","atk"],["item.hong_phan_kho_lau","atk"],["item.tuy_hoa_doat_hon_dao","atk"],["item.mi_anh_toa_tam_dao","bo:Uyên Ương Đoạt Phách"]],"4":[["item.thien_ho_mi_anh","atk"],["item.hong_loan_thien_ti","atk"]],"5":[["item.van_hoa_quy_nguyen_kinh","tl"],["item.dao_hoa_mi_phien","atk"],["item.hong_tran_nghiep_hoa","atk"]]},"quy":{"1":[["item.luyen_hon_quyet","tl"],["item.thuc_hon_quyet","tl"],["item.bach_cot_dich","atk"],["item.am_hon_cham","atk"],["item.quy_hoa_chu","atk"]],"2":[["item.duong_quy_kinh","tl"],["item.luyen_phach_tam_kinh","tl"],["item.vo_thuong_thu","atk"],["item.cot_lao_khon_hon","atk"],["item.quy_tinh_phe_hon","atk"],["item.le_quy_dien","def"]],"3":[["item.cuu_cot_duong_hon_kinh","tl"],["item.phong_do_chan_kinh","tl"],["item.cuu_cot_cau_hon","atk"],["item.chan_hon_loi_phap","atk"],["item.phan_quan_but","atk"],["item.cot_lao_khon_hon","bo:Cửu Cốt Khóa Hồn"],["item.cuu_cot_hon_co","bo:Cửu Cốt Khóa Hồn"]],"4":[["item.u_minh_quy_dien","tl"],["item.tang_hon_chung","atk"],["item.van_hon_chu","atk"],["item.han_hon_kinh","atk"]],"5":[["item.hoang_tuyen_quy_kinh","tl"],["item.u_minh_quy_liem","atk"],["item.van_quy_phien","atk"],["item.am_hoa_chan_kinh","atk"],["item.han_hon_kinh","bo:U Minh Hàn Hồn"],["item.u_minh_quy_dien","bo:U Minh Hàn Hồn"]]},"hoa_phap":{"1":[["item.xich_duong_cong","tl"],["item.liet_hoa_quyet","tl"],["item.liet_diem_chuong","atk"],["item.chu_gia_xich_tuoc_chi","atk"]],"2":[["item.cuu_chuyen_huyen_hoa_cong","tl"],["item.hoa_van_chuong","atk"]],"3":[["item.dan_ha_bat_diet_kinh","tl"],["item.hoa_phuong_niet_ban_kinh","tl"],["item.ha_tien_te_the_kinh","bo:Đan Hà Cửu Chuyển"],["item.ha_tien_dan_lo","bo:Đan Hà Cửu Chuyển"]],"4":[["item.cuu_duong_chan_kinh","tl"],["item.ly_hoa_chan_luc","tl"],["item.dan_ha_cuu_chuyen_kinh","bo:Đan Hà Cửu Chuyển"],["item.dan_ha_bat_diet_kinh","bo:Đan Hà Cửu Chuyển"],["item.ha_tien_te_the_kinh","bo:Đan Hà Cửu Chuyển"],["item.ha_tien_dan_lo","bo:Đan Hà Cửu Chuyển"]],"5":[["item.chuc_dung_hoa_dien","tl"],["item.phan_thien_chan_hoa","atk"]]},"am_sat":{"1":[["item.luoc_anh_quyet","tl"],["item.truy_hon_tieu","atk"],["item.tu_ly_tien","atk"],["item.phong_hau_thu","atk"]],"2":[["item.truy_menh_an","atk"],["item.doan_hau_chuy","atk"]],"3":[["item.vo_anh_ngoa","atk"],["item.tuyet_menh_thu","atk"]],"4":[["item.u_tung_tam_kinh","tl"],["item.huyet_anh_bo","atk"],["item.da_hanh_y","def"]],"5":[["item.vo_anh_sat_kinh","atk"],["item.tuyet_menh_ti","atk"]]}},"src":{"item.long_mach_duong_dan_kinh":"Bảo khố Thiên Long Đan Môn","item.truong_xuan_cong":"","item.phich_lich_dan_lo":"","item.linh_van_dan_binh":"Bảo khố Linh Vân Môn","item.dang_la_thu":"sự kiện (1)","item.xuan_vu_nhuan_mach_quyet":"","item.on_lo_quyet":"","item.duong_thao_quyet":"sự kiện (1)","item.bach_thao_ho_lo":"","item.bich_thuy_hoi_xuan":"","item.linh_van_ngung_dan_quyet":"Bảo khố Linh Vân Môn","item.linh_kiem_dan_tam_kinh":"Bảo khố Linh Kiếm Phái","item.thien_long_duoc_dinh":"Bảo khố Thiên Long Đan Môn","item.tinh_ta_dan_kiem":"Bảo khố Linh Kiếm Phái","item.dan_hoa_chi":"Bảo khố Tử Liên Đan Môn","item.bach_thao_huong_nang":"Bảo khố Đan Hà Cốc","item.van_moc_truong_sinh_quyet":"","item.van_duoc_tam_kinh":"sự kiện (1)","item.doan_truong_chi_phap":"","item.dan_ha_liet_diem_quyet":"Bảo khố Đan Hà Cốc","item.hau_tho_duoc_dinh":"","item.kho_moc_phung_xuan_quyet":"","item.tu_lien_dan_tam_kinh":"Bảo khố Tử Liên Đan Môn","item.thanh_nang_duoc_kinh":"","item.hoi_lo_luyen_doc_quyet":"Bảo khố Đan Hà Cốc","item.tu_kim_dan_lo":"","item.tu_kim_lien_dinh":"Bảo khố Tử Liên Đan Môn","item.dan_ha_bat_diet_kinh":"Bảo khố Đan Hà Cốc","item.ha_tien_te_the_kinh":"Bảo khố Đan Hà Cốc","item.ha_tien_dan_lo":"Bảo khố Đan Hà Cốc","item.tu_lien_hoa_doc_thu":"Bảo khố Tử Liên Đan Môn","item.dan_ha_cuu_chuyen_kinh":"Bảo khố Đan Hà Cốc","item.bach_doc_ho_lo":"","item.ngoc_dich_quyet":"","item.thanh_de_truong_xuan_kinh":"sự kiện (1)","item.luu_ly_tien_dang":"sự kiện (1)","item.cuu_chuyen_dan_kinh":"","item.tam_muoi_dan_hoa":"","item.bat_quai_dan_lo":"","item.ngu_am_tam_quyet":"","item.co_lan_ngoc_tieu":"Bảo khố Cô Lan Phái","item.han_nguyet_dich":"","item.thanh_truc_tieu":"","item.bach_nguyet_cam":"Bảo khố Bạch Nguyệt Âm Phái","item.tung_moc_cam":"","item.ngan_thien_chan_phach":"Bảo khố Ngân Thiền Âm Cung","item.pha_tran_co":"","item.thiet_phach_ban":"","item.luu_thuy_khuc":"","item.co_lan_tinh_tam_kinh":"Bảo khố Cô Lan Phái","item.kim_dao_doat_am":"Bảo khố Kim Đạo Âm Tông","item.thiet_huyen_ty_ba":"","item.hoa_thien_ti_ba":"Bảo khố tông ẩn?","item.bach_nguyet_toai_am":"Bảo khố Bạch Nguyệt Âm Phái","item.nhiep_hon_linh":"Chế: Nhiếp Hồn Linh đồ phổ","item.hoang_chung_nhiep_phach":"","item.thuy_hac_kinh_khong":"Bảo khố Thúy Hạc Âm Tông","item.thuy_hac_cam_tam_kinh":"Bảo khố Thúy Hạc Âm Tông","item.binh_sa_lac_nhan":"","item.tieu_vi_cam":"","item.phuong_minh_khong_hau":"","item.thuy_hac_cuu_am_tieu":"Bảo khố Thúy Hạc Âm Tông","item.hac_le_tieu":"","item.than_chung_mo_co":"","item.quy_loi_co":"Chế: Quỳ Lôi Cổ đồ phổ","item.phuc_hy_cam":"","item.thap_dien_mai_phuc":"","item.minh_ha_chung":"","item.canh_kim_quyet":"sự kiện (2)","item.bach_tuyet_kiem":"Bảo khố Bạch Tuyết Tông","item.loi_vu_xuyen_van":"Bảo khố tông ẩn?","item.trong_nhac_kiem_phap":"","item.thanh_phong_kiem":"Chế: Thanh Phong Kiếm đồ phổ; Tiệm Lò rèn","item.thanh_suong_kiem":"Chế: Thanh Sương Kiếm đồ phổ","item.lang_phong_quyet":"","item.hoa_van_kiem_phap":"","item.mo_dung_thanh_phong_kiem":"Bảo khố tông ẩn?","item.tich_hon_kiem":"Chế: Tịch Hồn Kiếm đồ phổ","item.thanh_van_kiem_quyet":"","item.thiet_kiem":"Chế: Thiết Kiếm đồ phổ; Tiệm Lò rèn; sự kiện (1)","item.phuong_duc_kiem_tam_kinh":"Bảo khố tông ẩn?","item.suong_nhan_ngung_than_kinh":"","item.thuy_hoa_giao_kiem":"Bảo khố Vạn Đạo Kiếm Phái","item.thien_ha_kiem":"Bảo khố Thiên Hà Kiếm Sơn Trang","item.tu_kim_phi_kiem":"Chế: Tử Kim Phi Kiếm đồ phổ; Chế: Tử Kim Phi Kiếm đồ phổ (thực thiết nha)","item.luu_van_kiem_phap":"Bảo khố Thanh Vân Kiếm Tông","item.cuu_tieu_bang_kiem":"Tiệm Chợ đổi Tuyết Bằng tộc","item.thuong_lan_kiem":"Chế: Thương Lan Kiếm cổ phổ","item.phan_nhac_kiem_quyet":"","item.tuyet_lac_mai_kiem":"Bảo khố Bạch Tuyết Tông","item.thu_thuy_kiem_quyet":"","item.hien_vien_tran_nhac_kiem":"Bảo khố tông ẩn?","item.thanh_van_duong_kiem_kinh":"Bảo khố Thanh Vân Kiếm Tông","item.bach_long_tran_quan_quyet":"Bảo khố Bách Long Môn","item.thanh_van_van_kiem_quyet":"Bảo khố Thanh Vân Kiếm Tông","item.thua_anh_kiem":"Chế: Thừa Ảnh Kiếm đồ phổ","item.tan_duong_kiem":"Bảo khố Bách Long Môn","item.vong_hai_kiem_dien":"Bảo khố Thanh Vân Kiếm Tông","item.kinh_loi_kiem":"Bảo khố Thanh Vân Kiếm Tông","item.ngan_hac_phi_tien_kinh":"Bảo khố Ngân Hạc Kiếm Tông","item.thien_ha_dao_huyen_kinh":"Bảo khố Thiên Hà Kiếm Sơn Trang","item.thai_bach_kiem_tam":"","item.minh_vu_kiem_quyet":"","item.long_boi_trong_kiem":"Bảo khố Bách Long Môn","item.phuong_linh_kiem":"Bảo khố tông ẩn?","item.liet_duong_kiem_dien":"","item.ngan_hac_kiem":"Bảo khố Ngân Hạc Kiếm Tông","item.kinh_hong_tien_kiem":"","item.ly_hoa_tien_kiem":"","item.tam_kiem_quyet":"sự kiện (1)","item.tu_truc_kiem_kinh":"","item.thanh_van_to_kiem":"Bảo khố Thanh Vân Kiếm Tông","item.doan_lang_kiem":"Chế: Đoạn Lãng Kiếm đồ phổ","item.thanh_van_doan_phong":"sự kiện (1)","item.tram_hai_doan_kiem":"chỉ trong bí cảnh","item.vo_minh_kiem":"","item.tru_tien_kiem":"","item.tu_tieu_than_kiem":"sự kiện (1)","item.thai_huyen_kiem_kinh":"sự kiện (1)","item.thanh_nguyet_doan_moc_quyet":"Bảo khố Thanh Nguyệt Khí Phái","item.liet_an_tang_phong_quyet":"Bảo khố Liệt Ẩn Khí Tông","item.toi_hoa_chuy":"","item.dung_kim_thu":"","item.toai_giap_loi_toa":"","item.bach_luyen_quyet":"","item.kim_suong_luyen_khi_kinh":"Bảo khố Kim Sương Khí Tông","item.le_tinh_hoa_lo_kinh":"Bảo khố Lễ Tinh Cung","item.kim_suong_pha_thuan_chuy":"Bảo khố Kim Sương Khí Tông","item.lien_hoa_phi_hoan":"Bảo khố tông ẩn?","item.luu_lien_doan_giap":"Bảo khố Lưu Liên Môn","item.dia_hoa_on_lo_kinh":"","item.tu_mau_phi_hoan":"","item.thanh_nguyet_toa":"Bảo khố Thanh Nguyệt Khí Phái","item.liet_an_nhan":"Bảo khố Liệt Ẩn Khí Tông","item.thai_mai_toa_lien":"Bảo khố Thái Mai Khí Phái","item.chuyen_luan_thuan":"sự kiện (2); chỉ trong bí cảnh","item.thai_duong_doan_kim_kinh":"Bảo khố Thái Dương Khí Tông","item.doan_hoa_chan_kinh":"","item.thai_duong_kim_luan":"Bảo khố Thái Dương Khí Tông","item.doan_kim_liet_thu":"Bảo khố Thái Dương Khí Tông","item.chung_tinh_cung_nguyet":"Bảo khố Lễ Tinh Cung","item.khi_linh_bao_giam":"","item.thien_cong_ngu_khi":"","item.pha_nhac_chuy":"","item.ban_long_thuan":"","item.thien_co_tam_hach":"sự kiện (1); chỉ trong bí cảnh","item.khai_vat_chan_kinh":"","item.van_binh_quy_tong":"","item.xich_mong_phu_kinh":"Bảo khố Xích Mộng Phù Các","item.minh_kinh_chi_thuy_quyet":"","item.tien_phach_phu_but":"Bảo khố Tiên Phách Phù Môn","item.ngu_loi_phu":"","item.xich_viem_phu":"","item.chi_thuy_tam_kinh":"","item.dao_moc_phu_kiem":"","item.ap_son_phu_quyet":"","item.ngung_thuy_phu_quyet":"","item.han_bang_phu":"","item.bach_mai_han_huong_quyet":"Bảo khố Bạch Mai Phù Sơn Trang","item.tien_phach_tran_hon_phu":"Bảo khố Tiên Phách Phù Môn","item.han_mai_tich_han_phu":"Bảo khố Bạch Mai Phù Sơn Trang","item.hai_ngan_tran_phu":"Bảo khố tông ẩn?","item.xich_tuoc_phu_luc":"","item.ho_than_phu_sach":"","item.van_tinh_phu_vu":"Bảo khố Vạn Tinh Phù Các","item.thanh_ngoc_tinh_phu":"Bảo khố Tiên Ngọc Cung","item.tien_ngoc_phu_kinh":"Bảo khố Tiên Ngọc Cung","item.bich_ngoc_phu_but":"Bảo khố Tiên Ngọc Cung","item.lien_hoan_moc_phu":"","item.mai_hoa_bao_phu":"Bảo khố Bạch Mai Phù Sơn Trang","item.ngoc_phu_phong_cam":"Bảo khố Tiên Ngọc Cung","item.tinh_ue_phu_but":"","item.van_phu_te_phat":"","item.huyen_vu_phu_giap":"","item.thai_thuong_phu_kinh":"","item.kim_quang_phu_chieu":"","item.cuu_mai_tinh_toa_quyet":"Bảo khố Cửu Mai Trận Các","item.bach_mai_tran_tam_quyet":"Bảo khố Bạch Mai Trận Sơn Trang","item.tu_huyen_tran_ky":"Bảo khố Tử Huyễn Trận Tông","item.thuy_mac_ho_tran":"","item.me_vu_tran_ky":"","item.thach_trung_tang_kim_quyet":"","item.gia_cat_vu_phien":"Bảo khố tông ẩn?","item.cuu_cung_tran_quyet":"","item.khon_thach_tran_ky":"","item.tuyet_dao_bang_hoa_kinh":"Bảo khố Tuyết Đạo Tông","item.tinh_phuong_ho_tran":"Bảo khố Tĩnh Phượng Trận Tông","item.tu_huyen_me_tran":"Bảo khố Tử Huyễn Trận Tông","item.me_tung_toa_co_tran":"Bảo khố Tàn Ẩn Trận Tông","item.gia_cat_bat_tran_ban":"Bảo khố tông ẩn?","item.phuong_vu_tran_ky":"Bảo khố Tĩnh Phượng Trận Tông","item.bach_mai_khon_tran_ban":"Bảo khố Bạch Mai Trận Sơn Trang","item.tuyet_dao_phong_son_tran":"Bảo khố Tuyết Đạo Tông","item.thuy_kinh_tran_ban":"","item.loi_nguc_quyet":"","item.cuu_mai_ho_son_ky":"Bảo khố Cửu Mai Trận Các","item.tan_an_tang_co_kinh":"Bảo khố Tàn Ẩn Trận Tông","item.thien_co_toan_kinh":"sự kiện (2); chỉ trong bí cảnh","item.pha_cam_tran_ban":"","item.tan_an_tran_ky":"Bảo khố Tàn Ẩn Trận Tông","item.thien_la_loi_tran":"","item.tran_nhac_dinh_hon_kinh":"","item.thien_dang_toa_long_quyet":"","item.thap_phuong_kim_toa":"","item.tran_son_tran_ban":"","item.tru_tien_tran_do":"","item.van_loi_thien_lao":"","item.cuu_chau_tran_dia_quyet":"","item.huong_hoa_tam_kinh":"","item.dia_tang_tam_kinh":"","item.kim_cuong_chuong":"","item.thiet_tich_truong":"","item.kim_chung_trao":"","item.thanh_tinh_tam_kinh":"","item.su_tu_hong":"","item.phan_am_moc_ngu":"","item.kim_tuyet_thien_kinh":"Bảo khố Kim Tuyết Tự","item.loi_am_phan_tam_kinh":"","item.hoa_duyen_kim_bat":"Bảo khố tông ẩn?","item.kim_cuong_hang_ma_chuong":"Bảo khố Kim Cương Tự","item.van_dao_phuc_ma_chuong":"Bảo khố Vạn Đạo Tự","item.hang_ma_chuong":"","item.phuc_ma_kim_cuong_quyen":"Bảo khố Kim Đạo Tự","item.kim_cang_phap_luan":"","item.bich_lien_ho_phap":"Bảo khố Bích Liên Tự","item.tu_kim_bat_vu":"","item.tuyet_lien_thien_truong":"Bảo khố tông ẩn?","item.kim_dao_thien_tam_kinh":"Bảo khố Kim Đạo Tự","item.bat_nha_tam_kinh":"","item.la_han_kim_chau":"","item.thich_khong_thien_truong":"Bảo khố Kim Cương Tự","item.thich_khong_thien_dinh":"Bảo khố Kim Cương Tự","item.kim_lan_ca_sa":"","item.dai_bi_chu":"","item.kim_cuong_bat_hoai_than":"Bảo khố Kim Cương Tự","item.pham_am_chan_ma_cong":"Bảo khố Kim Cương Tự","item.kim_dao_thien_truong":"Bảo khố Kim Đạo Tự","item.bat_dong_minh_vuong_kinh":"","item.kim_cuong_luyen_than":"","item.thien_thu_phat_chuong":"","item.hang_ma_kim_xu":"","item.dai_bi_thien_truong":"","item.thich_khong_xa_loi":"Bảo khố Kim Cương Tự","item.nhu_lai_tang_kinh":"","item.dai_nhat_phat_an":"","item.dai_phan_thien_chung":"","item.bat_diet_kim_than":"","item.hac_van_duong_thu_kinh":"Bảo khố Hắc Vân Ngự Thú Phái","item.bach_thu_thong_ngu":"Tiệm Chợ đêm thú cổ; sự kiện (2)","item.ngu_thu_hoan":"Tiệm Chợ đêm thú cổ; sự kiện (1)","item.vu_yen_xung_tran":"Bảo khố Vũ Yên Phái","item.ngu_thu_an":"Tiệm Chợ đêm thú cổ; Tiệm Lều thuộc da; sự kiện (2)","item.than_ha_thu_giap":"Bảo khố Thần Hà Ngự Thú Môn","item.duong_thu_quyet":"Tiệm Chợ đêm thú cổ; sự kiện (2)","item.linh_thu_dai":"Tiệm Chợ đêm thú cổ","item.bach_thu_cuong_hong":"Tiệm Chợ đêm thú cổ","item.kim_dao_hien_linh":"Bảo khố Kim Đạo Môn","item.thu_cot_dich":"Tiệm Chợ đêm thú cổ","item.kim_dao_muc_thu_kinh":"Bảo khố Kim Đạo Môn","item.muc_yeu_kinh":"Tiệm Chợ đêm thú cổ; sự kiện (1)","item.hac_van_toa_xa_lien":"Bảo khố Hắc Vân Ngự Thú Phái","item.doan_mai_te_kich":"Bảo khố Đoạn Mai Cung","item.tich_long_chan_hong":"Bảo khố Tịch Long Ngự Thú Các","item.bach_thu_linh_bai":"Tiệm Chợ đêm thú cổ","item.than_ha_xung_tran_hong":"Bảo khố Thần Hà Ngự Thú Môn","item.van_dao_thu_doat":"Bảo khố Vạn Đạo Ngự Thú Phái","item.van_thu_te_minh":"Tiệm Chợ đêm thú cổ","item.phuc_thu_an_quyet":"","item.tich_long_ngu_lang_kinh":"Bảo khố Tịch Long Ngự Thú Các","item.van_thu_quy_tong":"sự kiện (1)","item.khu_yeu_tien":"sự kiện (1)","item.van_yeu_phien":"Chế: Vạn Yêu Phiên cổ phổ; sự kiện (1)","item.khon_yeu_tac":"Tiệm Chợ đêm thú cổ","item.toa_lang_kim_hoan":"Bảo khố Tịch Long Ngự Thú Các","item.liet_lang_te_phe":"Bảo khố Tịch Long Ngự Thú Các","item.van_thu_trieu_phong":"","item.thu_hoang_chan_kinh":"sự kiện (1)","item.yeu_hoang_phien":"","item.thu_yeu_vong":"Tiệm Chợ đêm thú cổ","item.van_thu_sinh_hoan":"","item.van_yeu_trieu_lenh":"","item.huyen_ti_quyet":"Tiệm Sạp thợ khôi; sự kiện (1)","item.moc_khoi_quyet":"Tiệm Sạp thợ khôi; sự kiện (1)","item.nhiep_hach_thuat":"Tiệm Sạp thợ khôi","item.khoi_loi_ban":"Tiệm Sạp thợ khôi; sự kiện (1)","item.khoi_ti_thoa":"Tiệm Sạp thợ khôi","item.thuc_khoi_chi":"Tiệm Sạp thợ khôi","item.khoi_loi_hien_than":"Tiệm Sạp thợ khôi","item.ngan_mong_khoi_kinh":"Bảo khố Ngân Mộng Khôi Lỗi Cung","item.tien_dao_khoi_tam_kinh":"Bảo khố Tiên Đạo Môn","item.van_co_no":"Tiệm Lầu cơ quan","item.khu_khoi_thuat":"Tiệm Lầu cơ quan; sự kiện (1)","item.kim_dao_khu_khoi_lenh":"Bảo khố Kim Đạo Khôi Lỗi Môn","item.bach_dao_khoi_lo":"Bảo khố Bách Đạo Môn","item.bach_khoi_tam_kinh":"Tiệm Lầu cơ quan; sự kiện (2)","item.mong_ti_khoi_tuyen":"Bảo khố tông ẩn?","item.thiet_khoi_thu_quan":"Bảo khố tông ẩn?","item.trieu_khu_khoi_hach":"Bảo khố Kim Đạo Khôi Lỗi Môn","item.bach_an_khoi_kinh":"Bảo khố Bách Ẩn Các","item.tao_hoa_khoi_kinh":"Tiệm Lầu cơ quan; sự kiện (1)","item.thien_la_khoi_vong":"Tiệm Lầu cơ quan","item.van_khoi_trieu_tong":"Bảo khố Tiên Đạo Môn","item.ngan_ti_khien_hoan":"Tiệm Lầu cơ quan; sự kiện (1)","item.tien_dao_khoi_hach_lo":"Bảo khố Tiên Đạo Môn","item.an_khoi_dot_sat":"Bảo khố Bách Ẩn Các","item.cuu_chuyen_khoi_dien":"sự kiện (1)","item.huyen_thiet_khoi_giap":"","item.thien_co_khoi_kinh":"","item.ho_gia_khoi_ky":"","item.tien_dan_luyen_the_kinh":"Bảo khố Tiên Đan Phái","item.xich_nham_doan_the_quyet":"","item.phuc_ho_quyen":"","item.khai_bi_quyen":"","item.toai_thach_quyen_sao":"","item.bich_truc_bi_giap":"Bảo khố Bích Trúc Sơn Trang","item.ung_trao_cong":"","item.thiet_sa_chuong":"","item.hau_tho_quyet":"sự kiện (2)","item.loi_cuong_quyet":"","item.kim_cang_quyet":"","item.cam_long_thu":"","item.ban_thach_ho_the":"","item.kim_vu_sa_giap":"Bảo khố tông ẩn?","item.tho_linh_kinh":"sự kiện (1)","item.thuy_ha_luyen_than_kinh":"Bảo khố Thúy Hà Tông","item.han_chung_thiet_cot_cong":"Bảo khố Hàn Chung Sơn Trang","item.phuong_duc_doat_khi":"Bảo khố tông ẩn?","item.trieu_am_toai_thach_quyen":"Bảo khố Lạc Thiền Tông","item.khai_son_chuy":"","item.trieu_khu_co_giap":"Bảo khố Lạc Thiền Tông","item.liet_hoa_doan_cot":"","item.huyen_thiet_quyen_sao":"","item.nghich_trieu_quyen":"Bảo khố Vạn Vũ Các","item.liet_dia_quyen":"","item.quy_xa_trien_thu":"Bảo khố Huyền Vũ Môn","item.bich_truc_phan_chan":"Bảo khố Bích Trúc Sơn Trang","item.han_chung_trao":"Bảo khố Hàn Chung Sơn Trang","item.trong_son_quyet":"","item.van_vu_tay_cot_kinh":"Bảo khố Vạn Vũ Các","item.lac_thien_doan_cot_kinh":"Bảo khố Lạc Thiền Tông","item.ngao_duong_han_trieu_chuong":"Bảo khố Huyền Vũ Môn","item.dao_hai_chuy":"","item.tran_nhac_quyen":"","item.van_vu_thoa_y":"Bảo khố Vạn Vũ Các","item.huyen_vu_tran_hai_kinh":"Bảo khố Huyền Vũ Môn","item.huyen_vu_doi_son_quyen":"Bảo khố Huyền Vũ Môn","item.cuu_do_hac_thach_khai":"Bảo khố Huyền Vũ Môn","item.lac_thien_bat_dong_than":"Bảo khố Lạc Thiền Tông","item.ngu_nhac_luyen_than_kinh":"","item.hon_nguyen_luyen_the_kinh":"","item.thiet_thu_than":"Bảo khố Vạn Vũ Các","item.long_tuong_ba_the":"","item.o_kim_chien_giap":"","item.huyen_quy_doan_the":"","item.toai_nhac_quyen":"","item.thai_son_ap_dinh":"","item.huyen_vu_chien_giap":"","item.huyen_vu_thoai_giap":"Bảo khố Huyền Vũ Môn","item.huyen_vu_chan_kinh":"","item.thai_co_luyen_than":"","item.tran_hai_than_chuy":"","item.khai_thien_quyen":"","item.pha_son_than_quyen":"","item.am_sat_quyet":"","item.huyet_ma_nghich_mach":"","item.thuc_huyet_liem":"","item.huyet_anh_chi":"","item.am_cot_kiem":"","item.lang_nha_chuy":"Chế: Lang Nha Chủy đồ phổ","item.huyet_lang_chuy":"Tiệm Chợ đổi Lang tộc","item.thi_huyet_quyet":"","item.huyet_hoa_cham":"","item.huyet_diem_ma_trao":"","item.huyet_dang_tien":"","item.cau_hon_toa":"","item.ma_ho_thon_sat_kinh":"Bảo khố Ma Hổ Điện","item.doat_nguyen_ma_kinh":"","item.doan_sinh_huyet_dao":"Bảo khố Huyết Sát Tông","item.huyet_trao_cong":"","item.ma_ho_doat_huyet_trao":"Bảo khố Ma Hổ Điện","item.huyet_trieu_quyet":"","item.huyet_sat_phien":"","item.hoa_huyet_dai_phap":"","item.tu_la_huyet_kinh":"","item.huyet_ha_ma_kinh":"","item.huyet_mang_kinh":"","item.phe_than_huyet_chuong":"Bảo khố Đằng Cốt Huyết Điện","item.huyet_thu_ma_cong":"","item.bach_thu_huyet_chau":"Bảo khố Huyết Sát Tông","item.huyet_sat_phan_thien_cong":"Bảo khố Huyết Sát Tông","item.thau_thien_huyet_thu":"Bảo khố Huyết Sát Tông","item.huyet_nguc_cot_dao":"Bảo khố Huyết Sát Tông","item.dang_cot_huyet_kinh":"Bảo khố Đằng Cốt Huyết Điện","item.xa_cot_huyet_truong":"Bảo khố Đằng Cốt Huyết Điện","item.huyet_phuoc_chu":"","item.huyet_anh_thu":"","item.huyet_tri_ky":"sự kiện (1); chỉ trong bí cảnh","item.phe_huyet_ma_dao":"","item.cuu_u_han_ma_kinh":"","item.kim_huyet_ma_kinh":"","item.thi_huyet_ma_thuong":"","item.huyet_lao_ma_cong":"","item.huyet_luong_tran_quan_ky":"Bảo khố Huyết Sát Tông","item.xich_luyen_ma_dao":"","item.huyet_ha_phien":"Chế: Huyết Hà Phiên đồ phổ","item.thon_huyet_ma_chuong":"","item.bat_tu_huyet_than":"","item.huyet_hai_ma_dinh":"","item.thien_ma_chan_kinh":"","item.huyet_tuyen_ma_binh":"","item.tu_la_sat_kiem":"","item.xich_uyen_ma_kiem":"","item.thien_ma_an":"","item.truong_sinh_huyet_kinh":"","item.huyet_son_ma_than":"","item.huyet_ma_thien_dao":"","item.u_chung_tran_thi_quyet":"Bảo khố U Chung Môn","item.luyen_thi_bi_luc":"Tiệm Chợ âm; sự kiện (1)","item.thi_cot_tien":"Tiệm Chợ âm","item.am_thi_trao":"","item.that_tinh_quan_dinh":"","item.duong_thi_quyet":"Tiệm Chợ âm; sự kiện (1)","item.thu_thi_an":"Tiệm Chợ âm; sự kiện (1)","item.thi_doc_am_chuong":"","item.am_hoe_con":"","item.thi_no_chu":"Tiệm Chợ âm; sự kiện (1)","item.tu_am_bai":"Tiệm Chợ âm","item.thi_sat_chan_kinh":"sự kiện (1)","item.thiet_giap_thi_cong":"","item.duong_thi_quan":"sự kiện (1)","item.u_chung_khu_thi_lenh":"Bảo khố U Chung Môn","item.thi_du_dang":"","item.thi_vuong_hieu_lenh":"sự kiện (1)","item.am_diem_han_thi_chuong":"Bảo khố tông ẩn?","item.hac_sat_thi_giap":"","item.cuu_u_thi_kinh":"sự kiện (1)","item.han_thi_chuong":"","item.thi_vuong_quyen":"","item.thi_sat_trao":"sự kiện (1)","item.thi_hoang_an":"sự kiện (1)","item.khu_thi_linh":"Chế: Khu Thi Linh đồ phổ; Chế: Khu Thi Linh đồ phổ (táng âm mộc)","item.kim_lu_ngoc_y":"","item.huyen_am_thi_dinh":"sự kiện (1)","item.bat_hu_thi_kinh":"sự kiện (1)","item.thi_vuong_cot_truong":"","item.phi_cuong_trao":"Chế: Phi Cương Trảo đồ phổ","item.van_thi_doc_vu":"","item.phan_thi_quyet":"","item.bang_thi_cot_kiem":"","item.thi_hong_cong":"","item.cuu_am_thi_quan":"","item.co_long_hoa_huyet_kinh":"Bảo khố tông ẩn?","item.quy_nguyen_doc_kinh":"","item.tho_phong_sao":"","item.thanh_xa_cham":"","item.doc_bi_cong":"","item.bich_lan_doc_cham":"Chế: Bích Lân Độc Châm đồ phổ","item.ham_doc_chau":"","item.thu_co_an":"Tiệm Chợ đêm thú cổ; sự kiện (1)","item.co_dinh":"Tiệm Chợ đêm thú cổ; sự kiện (1)","item.duong_co_ung":"Tiệm Chợ đêm thú cổ","item.bach_trung_kinh":"Tiệm Chợ đêm thú cổ; sự kiện (2)","item.luyen_doc_quyet":"","item.duong_co_quyet":"Tiệm Chợ đêm thú cổ; sự kiện (1)","item.doc_diem_lo":"","item.bich_ngoc_ngung_doc_chi":"Bảo khố tông ẩn?","item.hac_sa_doc_chuong":"","item.hu_thuy_chuong":"","item.thuc_giap_tan":"","item.thien_ngoc_han_tuy_kinh":"Bảo khố tông ẩn?","item.doc_co_chan_kinh":"Tiệm Chợ đêm thú cổ","item.tu_cot_thuc_giap_cong":"Bảo khố tông ẩn?","item.hu_cot_ma_trao":"","item.phe_tam_doc_chi":"","item.bach_co_sao":"Tiệm Chợ đêm thú cổ","item.lam_chuong_tam_kinh":"","item.tu_cot_doc_cham":"Bảo khố tông ẩn?","item.bach_co_phe_than":"","item.huyet_co_bi_kinh":"","item.ngo_cong_cau":"","item.doc_hat_cong":"","item.giao_huyet_doc_trao":"Bảo khố tông ẩn?","item.thuc_doc_tam_kinh":"","item.co_mau_tam_kinh":"sự kiện (1)","item.ngu_chuong_huyen_cong":"","item.ngoc_toai_doc_bao":"Bảo khố tông ẩn?","item.thien_ngoc_doc_ho":"Bảo khố tông ẩn?","item.van_doc_kim_than":"","item.van_co_phien":"sự kiện (1)","item.that_bo_doc_kiem":"","item.van_doc_phien":"Chế: Vạn Độc Phiên đồ phổ","item.van_trung_qua_canh":"","item.ngu_co_dich":"","item.co_huyet_phan_bo":"sự kiện (1)","item.kim_tam_tam_kinh":"","item.van_co_thien_kinh":"sự kiện (1)","item.doc_long_tho_tuc":"","item.bich_thiem_boi":"","item.phan_doc_chan_kinh":"","item.hoa_cot_than_chuong":"","item.cuu_doc_thien_la":"","item.thai_chung_an_tinh_quyet":"Bảo khố Thái Chung Tông","item.tinh_hoa_kinh":"","item.lac_anh_cham":"","item.phi_thoa_thuat":"","item.hoi_mau_thuat":"","item.hop_hoan_tam_kinh":"","item.phong_nguyet_quyet":"","item.hop_hoan_huong_nang":"","item.thai_hoa_quyet":"","item.me_hon_huong_quyet":"","item.bang_co_ngoc_cot":"","item.long_phuong_hong_chuc":"","item.that_thai_hong_lang":"","item.am_duong_giao_thai_kinh":"","item.huyen_tan_kinh":"","item.tuy_huong_phong_linh":"","item.thai_chung_doat_tinh":"Bảo khố Thái Chung Tông","item.mi_anh_toa_tam_dao":"Bảo khố tông ẩn?","item.uyen_uong_boi":"","item.dien_mau_quyet":"","item.nghe_thuong_mi_vu":"","item.hong_tran_dao_tam_kinh":"Bảo khố tông ẩn?","item.nguyet_hoa_luyen_hinh":"","item.uyen_uong_song_dao":"Bảo khố tông ẩn?","item.hong_phan_kho_lau":"","item.tuy_hoa_doat_hon_dao":"Bảo khố tông ẩn?","item.me_tinh_kinh":"","item.phuong_cau_hoang_quyet":"","item.tang_kieu_quyet":"","item.giao_boi_ngoc_tran":"","item.thien_ho_mi_anh":"","item.hong_loan_thien_ti":"","item.van_hoa_quy_nguyen_kinh":"","item.dao_hoa_mi_phien":"","item.hong_tran_nghiep_hoa":"","item.luyen_hon_quyet":"Tiệm Chợ âm","item.thuc_hon_quyet":"","item.bach_cot_dich":"","item.am_hon_cham":"sự kiện (1)","item.quy_hoa_chu":"","item.minh_phach_quyet":"","item.duong_hon_quyet":"Tiệm Chợ âm; sự kiện (1)","item.quy_anh_bo":"","item.han_phach_chu":"","item.chieu_hon_linh":"Tiệm Chợ âm","item.khoc_tang_bong":"","item.nhiep_hon_thuat":"Tiệm Chợ âm; sự kiện (1)","item.toai_phach_chi":"","item.quy_tinh_dang":"Bảo khố tông ẩn?","item.duong_quy_kinh":"sự kiện (1)","item.luyen_phach_tam_kinh":"","item.vo_thuong_thu":"","item.cot_lao_khon_hon":"Bảo khố tông ẩn?","item.quy_tinh_phe_hon":"Bảo khố tông ẩn?","item.le_quy_dien":"","item.toai_hon_dinh":"sự kiện (1)","item.quy_phong_quyet":"","item.huyet_hon_linh":"sự kiện (1)","item.da_hanh_quyet":"","item.thieu_hon_quyet":"sự kiện (1)","item.cuu_cot_duong_hon_kinh":"Bảo khố tông ẩn?","item.phong_do_chan_kinh":"","item.cuu_cot_cau_hon":"Bảo khố tông ẩn?","item.chan_hon_loi_phap":"","item.phan_quan_but":"","item.cuu_cot_hon_co":"Bảo khố tông ẩn?","item.bach_quy_chan_kinh":"sự kiện (1)","item.bach_quy_phien":"sự kiện (1)","item.quy_than_phu_the":"","item.bich_lan_quy_dang":"","item.quy_khoc_thuat":"sự kiện (1)","item.nhiep_hon_dai_phap":"","item.u_minh_quy_dien":"sự kiện (1)","item.tang_hon_chung":"","item.van_hon_chu":"sự kiện (1)","item.han_hon_kinh":"","item.hoang_tuyen_quy_kinh":"","item.u_minh_quy_liem":"","item.van_quy_phien":"Chế: Vạn Quỷ Phiên đồ phổ","item.am_hoa_chan_kinh":"","item.van_hon_phien":"","item.xich_duong_cong":"","item.liet_hoa_quyet":"sự kiện (1)","item.liet_diem_chuong":"","item.chu_gia_xich_tuoc_chi":"Bảo khố tông ẩn?","item.cuu_chuyen_huyen_hoa_cong":"","item.hoa_van_chuong":"","item.hoa_phuong_niet_ban_kinh":"","item.cuu_duong_chan_kinh":"","item.ly_hoa_chan_luc":"","item.chuc_dung_hoa_dien":"","item.phan_thien_chan_hoa":"sự kiện (1)","item.luoc_anh_quyet":"","item.truy_hon_tieu":"","item.tu_ly_tien":"","item.phong_hau_thu":"","item.truy_menh_an":"","item.doan_hau_chuy":"","item.vo_anh_ngoa":"","item.tuyet_menh_thu":"","item.u_tung_tam_kinh":"","item.huyet_anh_bo":"","item.da_hanh_y":"","item.vo_anh_sat_kinh":"","item.tuyet_menh_ti":""},"ung":{"dan":{"1":[["item.long_mach_duong_dan_kinh","tl"],["item.truong_xuan_cong","tl"],["item.xuan_vu_nhuan_mach_quyet","tl"],["item.on_lo_quyet","tl"],["item.duong_thao_quyet","tl"],["item.phich_lich_dan_lo","atk"],["item.linh_van_dan_binh","atk"],["item.dang_la_thu","atk"],["item.bach_thao_ho_lo","atk"],["item.bich_thuy_hoi_xuan","atk"],["item.truong_xuan_cong","def"],["item.xuan_vu_nhuan_mach_quyet","def"],["item.long_mach_duong_dan_kinh","def"],["item.on_lo_quyet","def"]],"2":[["item.linh_van_ngung_dan_quyet","tl"],["item.linh_kiem_dan_tam_kinh","tl"],["item.van_moc_truong_sinh_quyet","tl"],["item.van_duoc_tam_kinh","tl"],["item.thien_long_duoc_dinh","atk"],["item.tinh_ta_dan_kiem","atk"],["item.dan_hoa_chi","atk"],["item.doan_truong_chi_phap","atk"],["item.dan_ha_liet_diem_quyet","atk"],["item.hau_tho_duoc_dinh","atk"],["item.kho_moc_phung_xuan_quyet","atk"],["item.bach_thao_huong_nang","def"],["item.van_duoc_tam_kinh","def"]],"3":[["item.tu_lien_dan_tam_kinh","tl"],["item.thanh_nang_duoc_kinh","tl"],["item.hoi_lo_luyen_doc_quyet","atk"],["item.tu_kim_dan_lo","atk"],["item.tu_kim_lien_dinh","atk"],["item.tu_lien_hoa_doc_thu","atk"],["item.ha_tien_te_the_kinh","atk"],["item.ha_tien_dan_lo","atk"],["item.tu_lien_dan_tam_kinh","def"],["item.thanh_nang_duoc_kinh","def"],["item.dan_ha_bat_diet_kinh","bo:Đan Hà Cửu Chuyển"],["item.ha_tien_te_the_kinh","bo:Đan Hà Cửu Chuyển"],["item.ha_tien_dan_lo","bo:Đan Hà Cửu Chuyển"]],"4":[["item.dan_ha_cuu_chuyen_kinh","tl"],["item.bach_doc_ho_lo","atk"],["item.ngoc_dich_quyet","atk"],["item.dan_ha_cuu_chuyen_kinh","def"],["item.thanh_de_truong_xuan_kinh","bo:Trường Xuân Ngọc Dịch"],["item.luu_ly_tien_dang","bo:Trường Xuân Ngọc Dịch"],["item.dan_ha_bat_diet_kinh","bo:Đan Hà Cửu Chuyển"],["item.ha_tien_te_the_kinh","bo:Đan Hà Cửu Chuyển"],["item.ha_tien_dan_lo","bo:Đan Hà Cửu Chuyển"]],"5":[["item.cuu_chuyen_dan_kinh","tl"],["item.tam_muoi_dan_hoa","atk"],["item.bat_quai_dan_lo","atk"],["item.cuu_chuyen_dan_kinh","def"]]},"am":{"1":[["item.ngu_am_tam_quyet","tl"],["item.co_lan_ngoc_tieu","atk"],["item.han_nguyet_dich","atk"],["item.thanh_truc_tieu","atk"],["item.tung_moc_cam","atk"],["item.ngan_thien_chan_phach","atk"],["item.pha_tran_co","atk"],["item.thiet_phach_ban","atk"],["item.bach_nguyet_cam","atk"],["item.luu_thuy_khuc","atk"],["item.bach_nguyet_cam","bo:Bạch Nguyệt Cầm Âm"]],"2":[["item.co_lan_tinh_tam_kinh","tl"],["item.kim_dao_doat_am","atk"],["item.thiet_huyen_ty_ba","atk"],["item.hoa_thien_ti_ba","atk"],["item.bach_nguyet_toai_am","atk"],["item.nhiep_hon_linh","atk"],["item.hoang_chung_nhiep_phach","atk"],["item.thuy_hac_kinh_khong","atk"],["item.bach_nguyet_toai_am","bo:Bạch Nguyệt Cầm Âm"],["item.bach_nguyet_cam","bo:Bạch Nguyệt Cầm Âm"]],"3":[["item.thuy_hac_cam_tam_kinh","tl"],["item.binh_sa_lac_nhan","atk"],["item.tieu_vi_cam","atk"],["item.phuong_minh_khong_hau","atk"],["item.thuy_hac_cuu_am_tieu","atk"]],"4":[["item.hac_le_tieu","atk"],["item.than_chung_mo_co","atk"],["item.quy_loi_co","atk"]],"5":[["item.phuc_hy_cam","atk"],["item.thap_dien_mai_phuc","atk"],["item.minh_ha_chung","atk"]]},"kiem":{"1":[["item.canh_kim_quyet","tl"],["item.bach_tuyet_kiem","atk"],["item.loi_vu_xuyen_van","atk"],["item.trong_nhac_kiem_phap","atk"],["item.thanh_suong_kiem","atk"],["item.hoa_van_kiem_phap","atk"],["item.thanh_phong_kiem","atk"],["item.mo_dung_thanh_phong_kiem","atk"],["item.tich_hon_kiem","atk"],["item.thanh_van_kiem_quyet","atk"],["item.thiet_kiem","atk"],["item.thanh_phong_kiem","bo:Phong Sương Kiếm Ý"],["item.thanh_suong_kiem","bo:Phong Sương Kiếm Ý"],["item.lang_phong_quyet","bo:Phong Sương Kiếm Ý"]],"2":[["item.phuong_duc_kiem_tam_kinh","tl"],["item.suong_nhan_ngung_than_kinh","tl"],["item.thuy_hoa_giao_kiem","atk"],["item.thien_ha_kiem","atk"],["item.tu_kim_phi_kiem","atk"],["item.luu_van_kiem_phap","atk"],["item.cuu_tieu_bang_kiem","atk"],["item.thuong_lan_kiem","atk"],["item.phan_nhac_kiem_quyet","atk"],["item.tuyet_lac_mai_kiem","atk"],["item.thu_thuy_kiem_quyet","atk"],["item.hien_vien_tran_nhac_kiem","atk"],["item.phuong_duc_kiem_tam_kinh","def"]],"3":[["item.thanh_van_duong_kiem_kinh","tl"],["item.bach_long_tran_quan_quyet","tl"],["item.ngan_hac_phi_tien_kinh","tl"],["item.thien_ha_dao_huyen_kinh","tl"],["item.thai_bach_kiem_tam","tl"],["item.thanh_van_van_kiem_quyet","atk"],["item.thua_anh_kiem","atk"],["item.tan_duong_kiem","atk"],["item.minh_vu_kiem_quyet","atk"],["item.long_boi_trong_kiem","atk"],["item.phuong_linh_kiem","atk"],["item.vong_hai_kiem_dien","atk"],["item.kinh_loi_kiem","atk"],["item.liet_duong_kiem_dien","atk"],["item.ngan_hac_kiem","atk"],["item.bach_long_tran_quan_quyet","def"],["item.vong_hai_kiem_dien","bo:Thanh Vân Vạn Kiếm"],["item.kinh_loi_kiem","bo:Thanh Vân Vạn Kiếm"]],"4":[["item.kinh_hong_tien_kiem","atk"],["item.ly_hoa_tien_kiem","atk"],["item.tam_kiem_quyet","atk"],["item.thanh_van_to_kiem","atk"],["item.doan_lang_kiem","atk"],["item.thanh_van_doan_phong","atk"],["item.tram_hai_doan_kiem","atk"],["item.tu_truc_kiem_kinh","atk"],["item.thua_anh_kiem","bo:Tử Trúc Kinh Hồng"],["item.tu_truc_kiem_kinh","bo:Tử Trúc Kinh Hồng"],["item.thanh_van_duong_kiem_kinh","bo:Thanh Vân Vạn Kiếm"],["item.vong_hai_kiem_dien","bo:Thanh Vân Vạn Kiếm"],["item.kinh_loi_kiem","bo:Thanh Vân Vạn Kiếm"],["item.thanh_van_van_kiem_quyet","bo:Thanh Vân Vạn Kiếm"],["item.thanh_van_to_kiem","bo:Thanh Vân Vạn Kiếm"]],"5":[["item.vo_minh_kiem","atk"],["item.tru_tien_kiem","atk"],["item.tu_tieu_than_kiem","atk"],["item.thai_huyen_kiem_kinh","atk"]]},"khi":{"1":[["item.thanh_nguyet_doan_moc_quyet","tl"],["item.liet_an_tang_phong_quyet","tl"],["item.bach_luyen_quyet","tl"],["item.toi_hoa_chuy","atk"],["item.dung_kim_thu","atk"],["item.toai_giap_loi_toa","atk"]],"2":[["item.kim_suong_luyen_khi_kinh","tl"],["item.le_tinh_hoa_lo_kinh","tl"],["item.dia_hoa_on_lo_kinh","tl"],["item.kim_suong_pha_thuan_chuy","atk"],["item.lien_hoa_phi_hoan","atk"],["item.luu_lien_doan_giap","atk"],["item.tu_mau_phi_hoan","atk"],["item.thanh_nguyet_toa","atk"],["item.liet_an_nhan","atk"],["item.thai_mai_toa_lien","atk"],["item.chuyen_luan_thuan","atk"],["item.dia_hoa_on_lo_kinh","def"]],"3":[["item.thai_duong_doan_kim_kinh","tl"],["item.doan_hoa_chan_kinh","tl"],["item.thai_duong_kim_luan","atk"],["item.doan_kim_liet_thu","atk"],["item.chung_tinh_cung_nguyet","atk"],["item.khi_linh_bao_giam","def"]],"4":[["item.thien_cong_ngu_khi","atk"],["item.pha_nhac_chuy","atk"],["item.ban_long_thuan","atk"],["item.thien_co_tam_hach","def"]],"5":[["item.khai_vat_chan_kinh","tl"],["item.van_binh_quy_tong","atk"],["item.khai_vat_chan_kinh","def"]]},"phu":{"1":[["item.xich_mong_phu_kinh","tl"],["item.minh_kinh_chi_thuy_quyet","tl"],["item.chi_thuy_tam_kinh","tl"],["item.tien_phach_phu_but","atk"],["item.ngu_loi_phu","atk"],["item.xich_viem_phu","atk"],["item.dao_moc_phu_kiem","atk"],["item.ap_son_phu_quyet","atk"],["item.ngung_thuy_phu_quyet","atk"],["item.han_bang_phu","atk"]],"2":[["item.bach_mai_han_huong_quyet","tl"],["item.tien_phach_tran_hon_phu","atk"],["item.han_mai_tich_han_phu","atk"],["item.hai_ngan_tran_phu","atk"],["item.xich_tuoc_phu_luc","atk"],["item.ho_than_phu_sach","atk"],["item.van_tinh_phu_vu","atk"],["item.thanh_ngoc_tinh_phu","atk"]],"3":[["item.tien_ngoc_phu_kinh","tl"],["item.bich_ngoc_phu_but","atk"],["item.lien_hoan_moc_phu","atk"],["item.mai_hoa_bao_phu","atk"],["item.ngoc_phu_phong_cam","atk"],["item.tinh_ue_phu_but","atk"]],"4":[["item.van_phu_te_phat","atk"],["item.huyen_vu_phu_giap","atk"]],"5":[["item.thai_thuong_phu_kinh","tl"],["item.kim_quang_phu_chieu","atk"]]},"tran":{"1":[["item.cuu_mai_tinh_toa_quyet","tl"],["item.bach_mai_tran_tam_quyet","tl"],["item.thach_trung_tang_kim_quyet","tl"],["item.tu_huyen_tran_ky","atk"],["item.thuy_mac_ho_tran","atk"],["item.me_vu_tran_ky","atk"],["item.cuu_cung_tran_quyet","atk"],["item.khon_thach_tran_ky","atk"],["item.thach_trung_tang_kim_quyet","def"],["item.bach_mai_tran_tam_quyet","def"],["item.cuu_mai_tinh_toa_quyet","def"],["item.gia_cat_vu_phien","bo:Gia Cát Bát Môn"]],"2":[["item.tuyet_dao_bang_hoa_kinh","tl"],["item.tinh_phuong_ho_tran","atk"],["item.tu_huyen_me_tran","atk"],["item.me_tung_toa_co_tran","atk"],["item.phuong_vu_tran_ky","atk"],["item.bach_mai_khon_tran_ban","atk"],["item.tuyet_dao_phong_son_tran","atk"],["item.gia_cat_bat_tran_ban","atk"],["item.thuy_kinh_tran_ban","atk"],["item.loi_nguc_quyet","atk"],["item.cuu_mai_ho_son_ky","atk"],["item.tuyet_dao_bang_hoa_kinh","def"],["item.gia_cat_bat_tran_ban","bo:Gia Cát Bát Môn"],["item.gia_cat_vu_phien","bo:Gia Cát Bát Môn"]],"3":[["item.tan_an_tang_co_kinh","tl"],["item.thien_co_toan_kinh","tl"],["item.tran_nhac_dinh_hon_kinh","tl"],["item.pha_cam_tran_ban","atk"],["item.tan_an_tran_ky","atk"],["item.thien_la_loi_tran","atk"],["item.thien_dang_toa_long_quyet","atk"],["item.tran_nhac_dinh_hon_kinh","def"]],"4":[["item.thap_phuong_kim_toa","atk"],["item.tran_son_tran_ban","atk"]],"5":[["item.tru_tien_tran_do","atk"],["item.van_loi_thien_lao","atk"],["item.cuu_chau_tran_dia_quyet","atk"]]},"phat":{"1":[["item.huong_hoa_tam_kinh","tl"],["item.dia_tang_tam_kinh","tl"],["item.thanh_tinh_tam_kinh","tl"],["item.kim_cuong_chuong","atk"],["item.thiet_tich_truong","atk"],["item.kim_chung_trao","atk"],["item.su_tu_hong","atk"],["item.phan_am_moc_ngu","atk"],["item.dia_tang_tam_kinh","def"]],"2":[["item.kim_tuyet_thien_kinh","tl"],["item.loi_am_phan_tam_kinh","tl"],["item.hoa_duyen_kim_bat","atk"],["item.kim_cuong_hang_ma_chuong","atk"],["item.van_dao_phuc_ma_chuong","atk"],["item.hang_ma_chuong","atk"],["item.phuc_ma_kim_cuong_quyen","atk"],["item.kim_cang_phap_luan","atk"],["item.bich_lien_ho_phap","atk"],["item.tu_kim_bat_vu","atk"],["item.tuyet_lien_thien_truong","atk"],["item.kim_tuyet_thien_kinh","def"]],"3":[["item.kim_dao_thien_tam_kinh","tl"],["item.bat_nha_tam_kinh","tl"],["item.la_han_kim_chau","atk"],["item.thich_khong_thien_truong","atk"],["item.thich_khong_thien_dinh","atk"],["item.pham_am_chan_ma_cong","atk"],["item.kim_dao_thien_truong","atk"],["item.bat_dong_minh_vuong_kinh","atk"],["item.dai_bi_chu","atk"],["item.kim_lan_ca_sa","def"],["item.kim_dao_thien_tam_kinh","def"],["item.dai_bi_chu","bo:Hàng Ma La Hán"],["item.kim_cuong_bat_hoai_than","bo:Kim Cương Phục Ma"],["item.pham_am_chan_ma_cong","bo:Kim Cương Phục Ma"]],"4":[["item.kim_cuong_luyen_than","tl"],["item.thien_thu_phat_chuong","atk"],["item.hang_ma_kim_xu","atk"],["item.dai_bi_thien_truong","atk"],["item.thich_khong_xa_loi","def"],["item.kim_cuong_luyen_than","def"],["item.la_han_kim_chau","bo:Hàng Ma La Hán"],["item.dai_bi_chu","bo:Hàng Ma La Hán"],["item.kim_cuong_bat_hoai_than","bo:Kim Cương Phục Ma"],["item.pham_am_chan_ma_cong","bo:Kim Cương Phục Ma"],["item.thich_khong_thien_dinh","bo:Kim Cương Phục Ma"],["item.thich_khong_thien_truong","bo:Kim Cương Phục Ma"]],"5":[["item.nhu_lai_tang_kinh","tl"],["item.dai_nhat_phat_an","atk"],["item.dai_phan_thien_chung","atk"],["item.bat_diet_kim_than","atk"]]},"ngu_thu":{"1":[["item.hac_van_duong_thu_kinh","tl"],["item.bach_thu_thong_ngu","tl"],["item.duong_thu_quyet","tl"],["item.linh_thu_dai","tl"],["item.ngu_thu_hoan","atk"],["item.vu_yen_xung_tran","atk"],["item.ngu_thu_an","atk"],["item.bach_thu_cuong_hong","atk"],["item.kim_dao_hien_linh","atk"],["item.than_ha_thu_giap","def"],["item.thu_cot_dich","def"],["item.duong_thu_quyet","def"]],"2":[["item.kim_dao_muc_thu_kinh","tl"],["item.muc_yeu_kinh","tl"],["item.hac_van_toa_xa_lien","atk"],["item.doan_mai_te_kich","atk"],["item.tich_long_chan_hong","atk"],["item.than_ha_xung_tran_hong","atk"],["item.van_dao_thu_doat","atk"],["item.van_thu_te_minh","atk"],["item.phuc_thu_an_quyet","atk"],["item.bach_thu_linh_bai","def"],["item.kim_dao_muc_thu_kinh","def"],["item.muc_yeu_kinh","def"]],"3":[["item.tich_long_ngu_lang_kinh","tl"],["item.van_thu_quy_tong","tl"],["item.khu_yeu_tien","atk"],["item.van_yeu_phien","atk"],["item.khon_yeu_tac","atk"],["item.liet_lang_te_phe","atk"],["item.van_thu_trieu_phong","atk"],["item.toa_lang_kim_hoan","def"],["item.van_thu_quy_tong","def"],["item.tich_long_ngu_lang_kinh","def"]],"4":[["item.thu_hoang_chan_kinh","tl"],["item.yeu_hoang_phien","atk"],["item.thu_yeu_vong","atk"],["item.thu_hoang_chan_kinh","def"]],"5":[["item.van_thu_sinh_hoan","atk"],["item.van_yeu_trieu_lenh","def"]]},"khoi_loi":{"1":[["item.huyen_ti_quyet","tl"],["item.moc_khoi_quyet","tl"],["item.nhiep_hach_thuat","atk"],["item.khoi_loi_ban","atk"],["item.khoi_ti_thoa","atk"],["item.thuc_khoi_chi","atk"],["item.khoi_loi_hien_than","atk"]],"2":[["item.ngan_mong_khoi_kinh","tl"],["item.tien_dao_khoi_tam_kinh","tl"],["item.bach_khoi_tam_kinh","tl"],["item.van_co_no","atk"],["item.khu_khoi_thuat","atk"],["item.kim_dao_khu_khoi_lenh","atk"],["item.mong_ti_khoi_tuyen","atk"],["item.thiet_khoi_thu_quan","atk"],["item.bach_dao_khoi_lo","def"],["item.tien_dao_khoi_tam_kinh","def"],["item.trieu_khu_khoi_hach","def"]],"3":[["item.bach_an_khoi_kinh","tl"],["item.tao_hoa_khoi_kinh","tl"],["item.thien_la_khoi_vong","atk"],["item.van_khoi_trieu_tong","atk"],["item.ngan_ti_khien_hoan","atk"],["item.an_khoi_dot_sat","atk"],["item.tien_dao_khoi_hach_lo","def"]],"4":[["item.cuu_chuyen_khoi_dien","tl"],["item.huyen_thiet_khoi_giap","def"]],"5":[["item.thien_co_khoi_kinh","tl"],["item.ho_gia_khoi_ky","atk"],["item.thien_co_khoi_kinh","def"]]},"the":{"1":[["item.tien_dan_luyen_the_kinh","tl"],["item.xich_nham_doan_the_quyet","tl"],["item.loi_cuong_quyet","tl"],["item.kim_cang_quyet","tl"],["item.phuc_ho_quyen","atk"],["item.khai_bi_quyen","atk"],["item.toai_thach_quyen_sao","atk"],["item.kim_chung_trao","atk"],["item.cam_long_thu","atk"],["item.ban_thach_ho_the","atk"],["item.bich_truc_bi_giap","def"],["item.kim_vu_sa_giap","def"],["item.tien_dan_luyen_the_kinh","def"],["item.tho_linh_kinh","def"],["item.ung_trao_cong","bo:Ưng Trảo Thiết Sa"],["item.thiet_sa_chuong","bo:Ưng Trảo Thiết Sa"],["item.hau_tho_quyet","bo:Ưng Trảo Thiết Sa"]],"2":[["item.thuy_ha_luyen_than_kinh","tl"],["item.han_chung_thiet_cot_cong","tl"],["item.liet_hoa_doan_cot","tl"],["item.phuong_duc_doat_khi","atk"],["item.trieu_am_toai_thach_quyen","atk"],["item.khai_son_chuy","atk"],["item.huyen_thiet_quyen_sao","atk"],["item.nghich_trieu_quyen","atk"],["item.liet_dia_quyen","atk"],["item.phuc_ma_kim_cuong_quyen","atk"],["item.quy_xa_trien_thu","atk"],["item.bich_truc_phan_chan","atk"],["item.han_chung_trao","atk"],["item.trieu_khu_co_giap","def"],["item.trong_son_quyet","def"],["item.han_chung_thiet_cot_cong","def"],["item.thuy_ha_luyen_than_kinh","def"]],"3":[["item.van_vu_tay_cot_kinh","tl"],["item.lac_thien_doan_cot_kinh","tl"],["item.ngu_nhac_luyen_than_kinh","tl"],["item.hon_nguyen_luyen_the_kinh","tl"],["item.ngao_duong_han_trieu_chuong","atk"],["item.dao_hai_chuy","atk"],["item.tran_nhac_quyen","atk"],["item.huyen_vu_doi_son_quyen","atk"],["item.thiet_thu_than","atk"],["item.lac_thien_bat_dong_than","atk"],["item.long_tuong_ba_the","atk"],["item.van_vu_thoa_y","def"],["item.o_kim_chien_giap","def"],["item.van_vu_tay_cot_kinh","def"],["item.ngu_nhac_luyen_than_kinh","def"],["item.la_han_kim_chau","bo:Hàng Ma La Hán"],["item.dai_bi_chu","bo:Hàng Ma La Hán"],["item.huyen_vu_tran_hai_kinh","bo:Huyền Vũ Trấn Hải"],["item.huyen_vu_doi_son_quyen","bo:Huyền Vũ Trấn Hải"],["item.cuu_do_hac_thach_khai","bo:Huyền Vũ Trấn Hải"],["item.trieu_am_toai_thach_quyen","bo:Lạc Thiền Triều Âm"],["item.lac_thien_bat_dong_than","bo:Lạc Thiền Triều Âm"],["item.trieu_khu_co_giap","bo:Lạc Thiền Triều Âm"]],"4":[["item.huyen_quy_doan_the","tl"],["item.kim_cuong_luyen_than","tl"],["item.hang_ma_kim_xu","atk"],["item.toai_nhac_quyen","atk"],["item.thai_son_ap_dinh","atk"],["item.huyen_vu_thoai_giap","atk"],["item.huyen_vu_chien_giap","def"],["item.huyen_quy_doan_the","def"],["item.kim_cuong_luyen_than","def"],["item.la_han_kim_chau","bo:Hàng Ma La Hán"],["item.dai_bi_chu","bo:Hàng Ma La Hán"],["item.huyen_vu_tran_hai_kinh","bo:Huyền Vũ Trấn Hải"],["item.huyen_vu_doi_son_quyen","bo:Huyền Vũ Trấn Hải"],["item.ngao_duong_han_trieu_chuong","bo:Huyền Vũ Trấn Hải"],["item.huyen_vu_thoai_giap","bo:Huyền Vũ Trấn Hải"],["item.cuu_do_hac_thach_khai","bo:Huyền Vũ Trấn Hải"]],"5":[["item.huyen_vu_chan_kinh","tl"],["item.thai_co_luyen_than","tl"],["item.tran_hai_than_chuy","atk"],["item.khai_thien_quyen","atk"],["item.pha_son_than_quyen","atk"],["item.bat_diet_kim_than","atk"],["item.huyen_vu_chan_kinh","def"],["item.thai_co_luyen_than","def"]]},"ma":{"1":[["item.am_sat_quyet","tl"],["item.huyet_ma_nghich_mach","tl"],["item.thi_huyet_quyet","tl"],["item.thuc_huyet_liem","atk"],["item.huyet_anh_chi","atk"],["item.am_cot_kiem","atk"],["item.huyet_hoa_cham","atk"],["item.huyet_diem_ma_trao","atk"],["item.huyet_dang_tien","atk"],["item.cau_hon_toa","atk"],["item.lang_nha_chuy","bo:Huyết Lang Phệ Nguyệt"],["item.huyet_lang_chuy","bo:Huyết Lang Phệ Nguyệt"],["item.thi_huyet_quyet","bo:Huyết Lang Phệ Nguyệt"]],"2":[["item.ma_ho_thon_sat_kinh","tl"],["item.doat_nguyen_ma_kinh","tl"],["item.huyet_trieu_quyet","tl"],["item.doan_sinh_huyet_dao","atk"],["item.huyet_trao_cong","atk"],["item.ma_ho_doat_huyet_trao","atk"],["item.huyet_sat_phien","atk"],["item.hoa_huyet_dai_phap","atk"],["item.huyet_trieu_quyet","def"],["item.ma_ho_thon_sat_kinh","def"]],"3":[["item.tu_la_huyet_kinh","tl"],["item.huyet_ha_ma_kinh","tl"],["item.dang_cot_huyet_kinh","tl"],["item.huyet_sat_phan_thien_cong","tl"],["item.huyet_mang_kinh","atk"],["item.phe_than_huyet_chuong","atk"],["item.huyet_thu_ma_cong","atk"],["item.xa_cot_huyet_truong","atk"],["item.huyet_phuoc_chu","atk"],["item.huyet_anh_thu","atk"],["item.huyet_nguc_cot_dao","atk"],["item.huyet_tri_ky","atk"],["item.phe_huyet_ma_dao","atk"],["item.thau_thien_huyet_thu","atk"],["item.bach_thu_huyet_chau","def"],["item.tu_la_huyet_kinh","def"],["item.huyet_ha_ma_kinh","def"],["item.dang_cot_huyet_kinh","def"],["item.huyet_sat_phan_thien_cong","bo:Huyết Sát Phần Thiên"],["item.thau_thien_huyet_thu","bo:Huyết Sát Phần Thiên"],["item.huyet_nguc_cot_dao","bo:Huyết Sát Phần Thiên"]],"4":[["item.cuu_u_han_ma_kinh","tl"],["item.kim_huyet_ma_kinh","tl"],["item.thi_huyet_ma_thuong","atk"],["item.huyet_lao_ma_cong","atk"],["item.huyet_luong_tran_quan_ky","atk"],["item.xich_luyen_ma_dao","atk"],["item.huyet_ha_phien","atk"],["item.thon_huyet_ma_chuong","atk"],["item.bat_tu_huyet_than","atk"],["item.huyet_hai_ma_dinh","atk"],["item.kim_huyet_ma_kinh","def"],["item.cuu_u_han_ma_kinh","def"],["item.huyet_sat_phan_thien_cong","bo:Huyết Sát Phần Thiên"],["item.thau_thien_huyet_thu","bo:Huyết Sát Phần Thiên"],["item.huyet_nguc_cot_dao","bo:Huyết Sát Phần Thiên"]],"5":[["item.thien_ma_chan_kinh","tl"],["item.huyet_tuyen_ma_binh","atk"],["item.tu_la_sat_kiem","atk"],["item.xich_uyen_ma_kiem","atk"],["item.thien_ma_an","atk"],["item.truong_sinh_huyet_kinh","atk"],["item.huyet_son_ma_than","atk"],["item.huyet_ma_thien_dao","atk"]]},"thi":{"1":[["item.u_chung_tran_thi_quyet","tl"],["item.luyen_thi_bi_luc","tl"],["item.duong_thi_quyet","tl"],["item.thi_cot_tien","atk"],["item.am_thi_trao","atk"],["item.that_tinh_quan_dinh","atk"],["item.thu_thi_an","atk"],["item.thi_doc_am_chuong","atk"],["item.am_hoe_con","atk"],["item.thi_no_chu","atk"],["item.u_chung_tran_thi_quyet","def"],["item.tu_am_bai","def"],["item.duong_thi_quyet","def"],["item.luyen_thi_bi_luc","def"]],"2":[["item.thi_sat_chan_kinh","tl"],["item.thiet_giap_thi_cong","tl"],["item.duong_thi_quan","atk"],["item.u_chung_khu_thi_lenh","atk"],["item.thi_du_dang","atk"],["item.thi_vuong_hieu_lenh","atk"],["item.am_diem_han_thi_chuong","atk"],["item.hac_sat_thi_giap","atk"],["item.thiet_giap_thi_cong","def"],["item.thi_sat_chan_kinh","def"]],"3":[["item.cuu_u_thi_kinh","tl"],["item.han_thi_chuong","atk"],["item.thi_vuong_quyen","atk"],["item.thi_sat_trao","atk"],["item.thi_hoang_an","atk"],["item.khu_thi_linh","atk"],["item.kim_lu_ngoc_y","atk"],["item.cuu_u_thi_kinh","def"],["item.huyen_am_thi_dinh","def"]],"4":[["item.bat_hu_thi_kinh","tl"],["item.thi_vuong_cot_truong","atk"],["item.phi_cuong_trao","atk"],["item.van_thi_doc_vu","atk"],["item.phan_thi_quyet","atk"],["item.bat_hu_thi_kinh","def"]],"5":[["item.bang_thi_cot_kiem","atk"],["item.thi_hong_cong","atk"],["item.cuu_am_thi_quan","def"]]},"doc":{"1":[["item.co_long_hoa_huyet_kinh","tl"],["item.quy_nguyen_doc_kinh","tl"],["item.bach_trung_kinh","tl"],["item.luyen_doc_quyet","tl"],["item.duong_co_quyet","tl"],["item.tho_phong_sao","atk"],["item.thanh_xa_cham","atk"],["item.doc_bi_cong","atk"],["item.thu_co_an","atk"],["item.doc_diem_lo","atk"],["item.co_dinh","atk"],["item.bich_ngoc_ngung_doc_chi","atk"],["item.hac_sa_doc_chuong","atk"],["item.hu_thuy_chuong","atk"],["item.thuc_giap_tan","atk"],["item.co_long_hoa_huyet_kinh","def"],["item.duong_co_ung","def"],["item.ham_doc_chau","def"],["item.luyen_doc_quyet","def"],["item.bich_lan_doc_cham","bo:Bích Lân Hàm Độc"],["item.ham_doc_chau","bo:Bích Lân Hàm Độc"],["item.thu_co_an","bo:Dưỡng Cổ Phệ Linh"],["item.co_dinh","bo:Dưỡng Cổ Phệ Linh"],["item.duong_co_ung","bo:Dưỡng Cổ Phệ Linh"]],"2":[["item.thien_ngoc_han_tuy_kinh","tl"],["item.doc_co_chan_kinh","tl"],["item.lam_chuong_tam_kinh","tl"],["item.tu_cot_thuc_giap_cong","atk"],["item.hu_cot_ma_trao","atk"],["item.phe_tam_doc_chi","atk"],["item.tu_cot_doc_cham","atk"],["item.bach_co_phe_than","atk"],["item.huyet_co_bi_kinh","atk"],["item.ngo_cong_cau","atk"],["item.doc_hat_cong","atk"],["item.giao_huyet_doc_trao","atk"],["item.bach_co_sao","def"],["item.thien_ngoc_han_tuy_kinh","def"],["item.lam_chuong_tam_kinh","def"],["item.bich_lan_doc_cham","bo:Bích Lân Hàm Độc"],["item.ham_doc_chau","bo:Bích Lân Hàm Độc"]],"3":[["item.thuc_doc_tam_kinh","tl"],["item.co_mau_tam_kinh","tl"],["item.ngu_chuong_huyen_cong","atk"],["item.ngoc_toai_doc_bao","atk"],["item.thien_ngoc_doc_ho","atk"],["item.van_doc_kim_than","atk"],["item.van_co_phien","atk"],["item.that_bo_doc_kiem","atk"],["item.van_doc_phien","atk"],["item.van_trung_qua_canh","atk"],["item.ngu_co_dich","atk"],["item.co_huyet_phan_bo","atk"],["item.thuc_doc_tam_kinh","def"],["item.co_mau_tam_kinh","def"],["item.thien_ngoc_han_tuy_kinh","bo:Thiên Ngọc Hàn Độc"]],"4":[["item.kim_tam_tam_kinh","tl"],["item.van_co_thien_kinh","tl"],["item.doc_long_tho_tuc","atk"],["item.bich_thiem_boi","def"],["item.kim_tam_tam_kinh","def"],["item.van_co_thien_kinh","def"]],"5":[["item.phan_doc_chan_kinh","tl"],["item.hoa_cot_than_chuong","atk"],["item.cuu_doc_thien_la","atk"],["item.phan_doc_chan_kinh","def"]]},"hop_hoan":{"1":[["item.thai_chung_an_tinh_quyet","tl"],["item.tinh_hoa_kinh","tl"],["item.hop_hoan_tam_kinh","tl"],["item.phong_nguyet_quyet","tl"],["item.hop_hoan_huong_nang","tl"],["item.lac_anh_cham","atk"],["item.phi_thoa_thuat","atk"],["item.hoi_mau_thuat","atk"],["item.thai_hoa_quyet","atk"],["item.me_hon_huong_quyet","atk"],["item.bang_co_ngoc_cot","atk"],["item.long_phuong_hong_chuc","atk"],["item.that_thai_hong_lang","atk"]],"2":[["item.am_duong_giao_thai_kinh","tl"],["item.huyen_tan_kinh","tl"],["item.uyen_uong_boi","tl"],["item.tuy_huong_phong_linh","atk"],["item.thai_chung_doat_tinh","atk"],["item.mi_anh_toa_tam_dao","atk"],["item.dien_mau_quyet","atk"],["item.nghe_thuong_mi_vu","atk"],["item.huyen_tan_kinh","def"]],"3":[["item.hong_tran_dao_tam_kinh","tl"],["item.nguyet_hoa_luyen_hinh","tl"],["item.uyen_uong_song_dao","atk"],["item.hong_phan_kho_lau","atk"],["item.tuy_hoa_doat_hon_dao","atk"],["item.me_tinh_kinh","atk"],["item.phuong_cau_hoang_quyet","atk"],["item.tang_kieu_quyet","atk"],["item.giao_boi_ngoc_tran","atk"],["item.mi_anh_toa_tam_dao","bo:Uyên Ương Đoạt Phách"]],"4":[["item.thien_ho_mi_anh","atk"],["item.hong_loan_thien_ti","atk"]],"5":[["item.van_hoa_quy_nguyen_kinh","tl"],["item.dao_hoa_mi_phien","atk"],["item.hong_tran_nghiep_hoa","atk"],["item.van_hoa_quy_nguyen_kinh","def"]]},"quy":{"1":[["item.luyen_hon_quyet","tl"],["item.thuc_hon_quyet","tl"],["item.minh_phach_quyet","tl"],["item.duong_hon_quyet","tl"],["item.bach_cot_dich","atk"],["item.am_hon_cham","atk"],["item.quy_hoa_chu","atk"],["item.quy_anh_bo","atk"],["item.han_phach_chu","atk"],["item.chieu_hon_linh","atk"],["item.khoc_tang_bong","atk"],["item.nhiep_hon_thuat","atk"],["item.toai_phach_chi","atk"],["item.quy_tinh_dang","atk"],["item.thuc_hon_quyet","def"]],"2":[["item.duong_quy_kinh","tl"],["item.luyen_phach_tam_kinh","tl"],["item.vo_thuong_thu","atk"],["item.cot_lao_khon_hon","atk"],["item.quy_tinh_phe_hon","atk"],["item.toai_hon_dinh","atk"],["item.quy_phong_quyet","atk"],["item.huyet_hon_linh","atk"],["item.da_hanh_quyet","atk"],["item.thieu_hon_quyet","atk"],["item.le_quy_dien","def"]],"3":[["item.cuu_cot_duong_hon_kinh","tl"],["item.phong_do_chan_kinh","tl"],["item.bach_quy_chan_kinh","tl"],["item.cuu_cot_cau_hon","atk"],["item.chan_hon_loi_phap","atk"],["item.phan_quan_but","atk"],["item.cuu_cot_hon_co","atk"],["item.bach_quy_phien","atk"],["item.quy_than_phu_the","atk"],["item.bich_lan_quy_dang","atk"],["item.quy_khoc_thuat","atk"],["item.nhiep_hon_dai_phap","atk"],["item.phong_do_chan_kinh","def"],["item.cot_lao_khon_hon","bo:Cửu Cốt Khóa Hồn"],["item.cuu_cot_hon_co","bo:Cửu Cốt Khóa Hồn"]],"4":[["item.u_minh_quy_dien","tl"],["item.tang_hon_chung","atk"],["item.van_hon_chu","atk"],["item.han_hon_kinh","atk"]],"5":[["item.hoang_tuyen_quy_kinh","tl"],["item.u_minh_quy_liem","atk"],["item.van_quy_phien","atk"],["item.am_hoa_chan_kinh","atk"],["item.van_hon_phien","atk"],["item.han_hon_kinh","bo:U Minh Hàn Hồn"],["item.u_minh_quy_dien","bo:U Minh Hàn Hồn"]]},"hoa_phap":{"1":[["item.xich_duong_cong","tl"],["item.liet_hoa_quyet","tl"],["item.liet_diem_chuong","atk"],["item.chu_gia_xich_tuoc_chi","atk"],["item.xich_duong_cong","def"],["item.liet_hoa_quyet","def"]],"2":[["item.cuu_chuyen_huyen_hoa_cong","tl"],["item.hoa_van_chuong","atk"],["item.cuu_chuyen_huyen_hoa_cong","def"]],"3":[["item.dan_ha_bat_diet_kinh","tl"],["item.hoa_phuong_niet_ban_kinh","tl"],["item.dan_ha_bat_diet_kinh","def"],["item.hoa_phuong_niet_ban_kinh","def"],["item.ha_tien_te_the_kinh","bo:Đan Hà Cửu Chuyển"],["item.ha_tien_dan_lo","bo:Đan Hà Cửu Chuyển"]],"4":[["item.cuu_duong_chan_kinh","tl"],["item.ly_hoa_chan_luc","tl"],["item.cuu_duong_chan_kinh","def"],["item.ly_hoa_chan_luc","def"],["item.dan_ha_cuu_chuyen_kinh","bo:Đan Hà Cửu Chuyển"],["item.dan_ha_bat_diet_kinh","bo:Đan Hà Cửu Chuyển"],["item.ha_tien_te_the_kinh","bo:Đan Hà Cửu Chuyển"],["item.ha_tien_dan_lo","bo:Đan Hà Cửu Chuyển"]],"5":[["item.chuc_dung_hoa_dien","tl"],["item.phan_thien_chan_hoa","atk"],["item.chuc_dung_hoa_dien","def"]]},"am_sat":{"1":[["item.luoc_anh_quyet","tl"],["item.truy_hon_tieu","atk"],["item.tu_ly_tien","atk"],["item.phong_hau_thu","atk"]],"2":[["item.truy_menh_an","atk"],["item.doan_hau_chuy","atk"]],"3":[["item.vo_anh_ngoa","atk"],["item.tuyet_menh_thu","atk"]],"4":[["item.u_tung_tam_kinh","tl"],["item.huyet_anh_bo","atk"],["item.da_hanh_y","def"]],"5":[["item.vo_anh_sat_kinh","atk"],["item.tuyet_menh_ti","atk"]]}},"it":{"item.long_mach_duong_dan_kinh":[["tho","moc"],0,25,4,""],"item.truong_xuan_cong":[["moc"],0,24,5,""],"item.xuan_vu_nhuan_mach_quyet":[["thuy","moc"],0,21,5,""],"item.on_lo_quyet":[["hoa"],0,12,3,""],"item.duong_thao_quyet":[["moc"],0,12,2,""],"item.phich_lich_dan_lo":[["hoa"],0.832,0,0,""],"item.linh_van_dan_binh":[["kim"],0.629,0,0,""],"item.dang_la_thu":[["moc"],0.563,0,0,""],"item.bach_thao_ho_lo":[["moc"],0.506,0,0,""],"item.bich_thuy_hoi_xuan":[["thuy"],0.455,0,0,""],"item.linh_van_ngung_dan_quyet":[["kim","tho"],0,38,0,""],"item.linh_kiem_dan_tam_kinh":[["thuy"],0,38,0,""],"item.van_moc_truong_sinh_quyet":[["moc"],0,37,0,""],"item.van_duoc_tam_kinh":[["moc"],0,35,7,""],"item.thien_long_duoc_dinh":[["tho"],0.953,0,0,""],"item.tinh_ta_dan_kiem":[["thuy"],0.822,0,0,""],"item.dan_hoa_chi":[["hoa"],0.718,0,0,""],"item.doan_truong_chi_phap":[["moc"],0.69,0,0,""],"item.dan_ha_liet_diem_quyet":[["hoa"],0.612,0,0,""],"item.hau_tho_duoc_dinh":[["tho"],0.477,0,0,""],"item.kho_moc_phung_xuan_quyet":[["moc"],0.43,0,0,""],"item.bach_thao_huong_nang":[["moc"],0,0,10,""],"item.tu_lien_dan_tam_kinh":[["hoa","tho"],0,55,4,""],"item.thanh_nang_duoc_kinh":[["moc"],0,50,3,""],"item.hoi_lo_luyen_doc_quyet":[["hoa"],0.685,0,0,""],"item.tu_kim_dan_lo":[["hoa"],0.67,0,0,""],"item.tu_kim_lien_dinh":[["tho"],0.631,0,0,""],"item.tu_lien_hoa_doc_thu":[["hoa"],0.548,0,0,""],"item.ha_tien_te_the_kinh":[["moc"],0.506,0,0,""],"item.ha_tien_dan_lo":[["hoa","moc"],0.505,0,0,""],"item.dan_ha_bat_diet_kinh":[["hoa"],0,60,20,""],"item.dan_ha_cuu_chuyen_kinh":[["moc","hoa"],0,79,8,""],"item.bach_doc_ho_lo":[["moc"],0.612,0,0,""],"item.ngoc_dich_quyet":[["thuy"],0.501,0,0,""],"item.thanh_de_truong_xuan_kinh":[["moc"],0,75,15,""],"item.luu_ly_tien_dang":[["hoa"],0.367,0,0,""],"item.cuu_chuyen_dan_kinh":[["moc"],0,90,6,""],"item.tam_muoi_dan_hoa":[["hoa"],0.475,0,0,""],"item.bat_quai_dan_lo":[["hoa"],0.473,0,0,""],"item.ngu_am_tam_quyet":[["moc"],0,12,0,""],"item.co_lan_ngoc_tieu":[["thuy"],1.014,0,0,""],"item.han_nguyet_dich":[["vo_sac"],0.966,0,0,""],"item.thanh_truc_tieu":[["vo_sac"],0.954,0,0,""],"item.tung_moc_cam":[["vo_sac"],0.85,0,0,""],"item.ngan_thien_chan_phach":[["moc"],0.773,0,0,""],"item.pha_tran_co":[["vo_sac"],0.736,0,0,""],"item.thiet_phach_ban":[["vo_sac"],0.653,0,0,""],"item.bach_nguyet_cam":[["hoa","kim"],0.557,0,0,""],"item.luu_thuy_khuc":[["thuy"],0.506,0,0,""],"item.co_lan_tinh_tam_kinh":[["thuy","tho"],0,38,0,""],"item.kim_dao_doat_am":[["thuy"],0.945,0,0,""],"item.thiet_huyen_ty_ba":[["vo_sac"],0.902,0,0,""],"item.hoa_thien_ti_ba":[["hoa"],0.759,0,0,""],"item.bach_nguyet_toai_am":[["kim"],0.747,0,0,""],"item.nhiep_hon_linh":[["vo_sac"],0.635,0,0,""],"item.hoang_chung_nhiep_phach":[["kim"],0.582,0,0,""],"item.thuy_hac_kinh_khong":[["moc"],0.56,0,0,""],"item.thuy_hac_cam_tam_kinh":[["moc","hoa"],0,52,0,""],"item.binh_sa_lac_nhan":[["bang"],0.665,0,0,""],"item.tieu_vi_cam":[["vo_sac"],0.665,0,0,""],"item.phuong_minh_khong_hau":[["vo_sac"],0.627,0,0,""],"item.thuy_hac_cuu_am_tieu":[["hoa"],0.548,0,0,""],"item.hac_le_tieu":[["vo_sac"],0.8,0,0,""],"item.than_chung_mo_co":[["kim"],0.79,0,0,""],"item.quy_loi_co":[["loi"],0.708,0,0,""],"item.phuc_hy_cam":[["vo_sac"],0.644,0,0,""],"item.thap_dien_mai_phuc":[["loi"],0.594,0,0,""],"item.minh_ha_chung":[["am"],0.499,0,0,""],"item.canh_kim_quyet":[["kim"],0,12,0,"k"],"item.bach_tuyet_kiem":[["moc"],1.046,0,0,"k"],"item.loi_vu_xuyen_van":[["moc"],1.023,0,0,"k"],"item.trong_nhac_kiem_phap":[["tho"],1.012,0,0,"k"],"item.thanh_suong_kiem":[["kim"],1.0,0,0,"k"],"item.hoa_van_kiem_phap":[["hoa"],0.989,0,0,"k"],"item.thanh_phong_kiem":[["kim"],0.989,0,0,"k"],"item.mo_dung_thanh_phong_kiem":[["kim"],0.98,0,0,"k"],"item.tich_hon_kiem":[["am"],0.931,0,0,"k"],"item.thanh_van_kiem_quyet":[["kim"],0.92,0,0,"k"],"item.thiet_kiem":[["kim"],0.9,0,0,"k"],"item.lang_phong_quyet":[["phong"],0,20,0,""],"item.phuong_duc_kiem_tam_kinh":[["moc"],0,37,4,"k"],"item.suong_nhan_ngung_than_kinh":[["kim","bang"],0,33,0,"k"],"item.thuy_hoa_giao_kiem":[["hoa","thuy"],1.048,0,0,"k"],"item.thien_ha_kiem":[["thuy"],0.976,0,0,"k"],"item.tu_kim_phi_kiem":[["kim"],0.92,0,0,"k"],"item.luu_van_kiem_phap":[["kim"],0.911,0,0,"k"],"item.cuu_tieu_bang_kiem":[["bang"],0.902,0,0,"k"],"item.thuong_lan_kiem":[["kim"],0.896,0,0,"k"],"item.phan_nhac_kiem_quyet":[["tho"],0.889,0,0,"k"],"item.tuyet_lac_mai_kiem":[["moc"],0.837,0,0,"k"],"item.thu_thuy_kiem_quyet":[["kim","thuy"],0.8,0,0,"k"],"item.hien_vien_tran_nhac_kiem":[["kim","tho"],0.762,0,0,"k"],"item.thanh_van_duong_kiem_kinh":[["kim"],0,58,0,"k"],"item.bach_long_tran_quan_quyet":[["tho"],0,55,3,"k"],"item.ngan_hac_phi_tien_kinh":[["hoa"],0,53,0,"k"],"item.thien_ha_dao_huyen_kinh":[["thuy"],0,53,0,"k"],"item.thai_bach_kiem_tam":[["kim"],0,45,0,"k"],"item.thanh_van_van_kiem_quyet":[["kim"],1.249,0,0,"k"],"item.thua_anh_kiem":[["kim"],0.92,0,0,"k"],"item.tan_duong_kiem":[["tho","hoa"],0.846,0,0,"k"],"item.minh_vu_kiem_quyet":[["am"],0.824,0,0,"k"],"item.long_boi_trong_kiem":[["tho"],0.821,0,0,"k"],"item.phuong_linh_kiem":[["moc"],0.789,0,0,"k"],"item.vong_hai_kiem_dien":[["kim"],0.78,0,0,"k"],"item.kinh_loi_kiem":[["kim"],0.774,0,0,"k"],"item.liet_duong_kiem_dien":[["hoa"],0.728,0,0,"k"],"item.ngan_hac_kiem":[["hoa"],0.71,0,0,"k"],"item.kinh_hong_tien_kiem":[["kim"],0.92,0,0,"k"],"item.ly_hoa_tien_kiem":[["hoa"],0.837,0,0,"k"],"item.tam_kiem_quyet":[["kim"],0.764,0,0,"k"],"item.thanh_van_to_kiem":[["kim"],0.727,0,0,"k"],"item.doan_lang_kiem":[["thuy","kim"],0.708,0,0,"k"],"item.thanh_van_doan_phong":[["kim","thuy"],0.69,0,0,"k"],"item.tram_hai_doan_kiem":[["kim","thuy"],0.676,0,0,"k"],"item.tu_truc_kiem_kinh":[["moc"],0.616,0,0,"k"],"item.vo_minh_kiem":[["am"],0.892,0,0,"k"],"item.tru_tien_kiem":[["kim"],0.86,0,0,"k"],"item.tu_tieu_than_kiem":[["loi"],0.799,0,0,"k"],"item.thai_huyen_kiem_kinh":[["kim"],0.736,0,0,"k"],"item.thanh_nguyet_doan_moc_quyet":[["moc"],0,25,0,""],"item.liet_an_tang_phong_quyet":[["kim"],0,25,0,""],"item.bach_luyen_quyet":[["kim"],0,12,0,""],"item.toi_hoa_chuy":[["hoa"],0.943,0,0,""],"item.dung_kim_thu":[["kim"],0.931,0,0,""],"item.toai_giap_loi_toa":[["loi"],0.92,0,0,""],"item.kim_suong_luyen_khi_kinh":[["hoa","moc"],0,38,0,""],"item.le_tinh_hoa_lo_kinh":[["hoa"],0,37,0,""],"item.dia_hoa_on_lo_kinh":[["hoa","tho"],0,33,4,""],"item.kim_suong_pha_thuan_chuy":[["hoa"],0.967,0,0,""],"item.lien_hoa_phi_hoan":[["hoa"],0.966,0,0,""],"item.luu_lien_doan_giap":[["hoa"],0.936,0,0,""],"item.tu_mau_phi_hoan":[["kim"],0.863,0,0,""],"item.thanh_nguyet_toa":[["moc"],0.822,0,0,""],"item.liet_an_nhan":[["kim"],0.817,0,0,""],"item.thai_mai_toa_lien":[["kim"],0.666,0,0,""],"item.chuyen_luan_thuan":[["kim","tho"],0.552,0,0,""],"item.thai_duong_doan_kim_kinh":[["kim","thuy"],0,55,0,""],"item.doan_hoa_chan_kinh":[["hoa"],0,50,0,""],"item.thai_duong_kim_luan":[["kim","thuy"],1.005,0,0,""],"item.doan_kim_liet_thu":[["kim"],0.78,0,0,""],"item.chung_tinh_cung_nguyet":[["hoa"],0.719,0,0,""],"item.khi_linh_bao_giam":[["kim"],0,0,6,""],"item.thien_cong_ngu_khi":[["kim"],0.874,0,0,""],"item.pha_nhac_chuy":[["kim","tho"],0.683,0,0,""],"item.ban_long_thuan":[["kim"],0.552,0,0,""],"item.thien_co_tam_hach":[["kim","tho"],0,0,4,""],"item.khai_vat_chan_kinh":[["hoa","tho"],0,90,8,""],"item.van_binh_quy_tong":[["kim"],0.643,0,0,""],"item.xich_mong_phu_kinh":[["hoa"],0,23,0,""],"item.minh_kinh_chi_thuy_quyet":[["kim","thuy"],0,21,0,""],"item.chi_thuy_tam_kinh":[["thuy"],0,21,0,""],"item.tien_phach_phu_but":[["tho"],1.079,0,0,""],"item.ngu_loi_phu":[["loi"],0.9,0,0,""],"item.xich_viem_phu":[["hoa"],0.793,0,0,""],"item.dao_moc_phu_kiem":[["moc"],0.759,0,0,""],"item.ap_son_phu_quyet":[["tho"],0.699,0,0,""],"item.ngung_thuy_phu_quyet":[["thuy"],0.655,0,0,""],"item.han_bang_phu":[["bang"],0.589,0,0,""],"item.bach_mai_han_huong_quyet":[["hoa"],0,37,0,""],"item.tien_phach_tran_hon_phu":[["tho"],0.754,0,0,""],"item.han_mai_tich_han_phu":[["hoa"],0.687,0,0,""],"item.hai_ngan_tran_phu":[["thuy"],0.654,0,0,""],"item.xich_tuoc_phu_luc":[["hoa"],0.618,0,0,""],"item.ho_than_phu_sach":[["kim"],0.613,0,0,""],"item.van_tinh_phu_vu":[["hoa"],0.612,0,0,""],"item.thanh_ngoc_tinh_phu":[["thuy"],0.548,0,0,""],"item.tien_ngoc_phu_kinh":[["thuy"],0,55,0,""],"item.bich_ngoc_phu_but":[["thuy"],0.811,0,0,""],"item.lien_hoan_moc_phu":[["moc"],0.696,0,0,""],"item.mai_hoa_bao_phu":[["hoa"],0.655,0,0,""],"item.ngoc_phu_phong_cam":[["thuy"],0.65,0,0,""],"item.tinh_ue_phu_but":[["thuy"],0.422,0,0,""],"item.van_phu_te_phat":[["hoa"],0.773,0,0,""],"item.huyen_vu_phu_giap":[["thuy"],0.552,0,0,""],"item.thai_thuong_phu_kinh":[["thuy"],0,90,0,""],"item.kim_quang_phu_chieu":[["kim"],0.655,0,0,""],"item.cuu_mai_tinh_toa_quyet":[["thuy","tho"],0,26,1,""],"item.bach_mai_tran_tam_quyet":[["tho"],0,25,1,""],"item.thach_trung_tang_kim_quyet":[["tho","kim"],0,21,1,""],"item.tu_huyen_tran_ky":[["hoa"],0.81,0,0,""],"item.thuy_mac_ho_tran":[["thuy"],0.76,0,0,""],"item.me_vu_tran_ky":[["thuy"],0.735,0,0,""],"item.cuu_cung_tran_quyet":[["tho"],0.677,0,0,""],"item.khon_thach_tran_ky":[["tho"],0.653,0,0,""],"item.gia_cat_vu_phien":[["phong"],0,0,0,""],"item.tuyet_dao_bang_hoa_kinh":[["thuy","hoa"],0,38,2,""],"item.tinh_phuong_ho_tran":[["kim"],0.763,0,0,""],"item.tu_huyen_me_tran":[["thuy"],0.704,0,0,""],"item.me_tung_toa_co_tran":[["moc"],0.704,0,0,""],"item.phuong_vu_tran_ky":[["moc"],0.687,0,0,""],"item.bach_mai_khon_tran_ban":[["tho"],0.678,0,0,""],"item.tuyet_dao_phong_son_tran":[["thuy"],0.627,0,0,""],"item.gia_cat_bat_tran_ban":[["tho"],0.618,0,0,""],"item.thuy_kinh_tran_ban":[["thuy"],0.601,0,0,""],"item.loi_nguc_quyet":[["loi"],0.581,0,0,""],"item.cuu_mai_ho_son_ky":[["thuy","tho"],0.526,0,0,""],"item.tan_an_tang_co_kinh":[["moc"],0,52,0,""],"item.thien_co_toan_kinh":[["kim"],0,45,0,""],"item.tran_nhac_dinh_hon_kinh":[["tho"],0,45,1,""],"item.pha_cam_tran_ban":[["kim"],0.816,0,0,""],"item.tan_an_tran_ky":[["moc"],0.708,0,0,""],"item.thien_la_loi_tran":[["loi"],0.59,0,0,""],"item.thien_dang_toa_long_quyet":[["moc"],0.565,0,0,""],"item.thap_phuong_kim_toa":[["kim"],0.596,0,0,""],"item.tran_son_tran_ban":[["tho"],0.503,0,0,""],"item.tru_tien_tran_do":[["kim","thuy"],0.53,0,0,""],"item.van_loi_thien_lao":[["loi"],0.456,0,0,""],"item.cuu_chau_tran_dia_quyet":[["tho"],0.409,0,0,""],"item.huong_hoa_tam_kinh":[["hoa"],0,21,0,""],"item.dia_tang_tam_kinh":[["tho"],0,21,1,""],"item.thanh_tinh_tam_kinh":[["vo_sac"],0,12,0,""],"item.kim_cuong_chuong":[["kim"],0.95,0,0,""],"item.thiet_tich_truong":[["kim"],0.81,0,0,""],"item.kim_chung_trao":[["kim"],0.8,0,0,"b"],"item.su_tu_hong":[["vo_sac"],0.654,0,0,""],"item.phan_am_moc_ngu":[["vo_sac"],0.576,0,0,""],"item.kim_tuyet_thien_kinh":[["kim"],0,40,2,""],"item.loi_am_phan_tam_kinh":[["loi","hoa"],0,33,0,""],"item.hoa_duyen_kim_bat":[["kim"],0.858,0,0,""],"item.kim_cuong_hang_ma_chuong":[["kim"],0.828,0,0,""],"item.van_dao_phuc_ma_chuong":[["kim"],0.822,0,0,""],"item.hang_ma_chuong":[["hoa"],0.754,0,0,""],"item.phuc_ma_kim_cuong_quyen":[["tho"],0.71,0,0,"b"],"item.kim_cang_phap_luan":[["kim"],0.705,0,0,""],"item.bich_lien_ho_phap":[["thuy"],0.687,0,0,""],"item.tu_kim_bat_vu":[["kim"],0.675,0,0,""],"item.tuyet_lien_thien_truong":[["kim"],0.675,0,0,""],"item.kim_dao_thien_tam_kinh":[["tho","moc"],0,52,2,""],"item.bat_nha_tam_kinh":[["kim"],0,45,0,""],"item.la_han_kim_chau":[["kim"],0.992,0,0,""],"item.thich_khong_thien_truong":[["kim","tho"],0.762,0,0,""],"item.thich_khong_thien_dinh":[["tho"],0.713,0,0,""],"item.pham_am_chan_ma_cong":[["kim"],0.581,0,0,""],"item.kim_dao_thien_truong":[["moc"],0.548,0,0,""],"item.bat_dong_minh_vuong_kinh":[["tho"],0.485,0,0,""],"item.dai_bi_chu":[["tho"],0.453,0,0,""],"item.kim_lan_ca_sa":[["kim"],0,0,14,""],"item.kim_cuong_bat_hoai_than":[["kim"],0,44,6,""],"item.kim_cuong_luyen_than":[["kim"],0,66,9,"b"],"item.thien_thu_phat_chuong":[["kim"],0.992,0,0,""],"item.hang_ma_kim_xu":[["kim"],0.88,0,0,"b"],"item.dai_bi_thien_truong":[["moc"],0.501,0,0,""],"item.thich_khong_xa_loi":[["kim","tho"],0,0,16,""],"item.nhu_lai_tang_kinh":[["vo_sac"],0,100,0,""],"item.dai_nhat_phat_an":[["hoa"],0.69,0,0,""],"item.dai_phan_thien_chung":[["kim"],0.55,0,0,""],"item.bat_diet_kim_than":[["kim"],0.541,0,0,"b"],"item.hac_van_duong_thu_kinh":[["tho"],0,22,0,""],"item.bach_thu_thong_ngu":[["moc"],0,20,0,""],"item.duong_thu_quyet":[["moc"],0,11,2,""],"item.linh_thu_dai":[["moc"],0,8,0,""],"item.ngu_thu_hoan":[["kim"],1.0,0,0,""],"item.vu_yen_xung_tran":[["tho"],0.943,0,0,""],"item.ngu_thu_an":[["moc"],0.9,0,0,""],"item.bach_thu_cuong_hong":[["tho"],0.64,0,0,""],"item.kim_dao_hien_linh":[["moc"],0.557,0,0,""],"item.than_ha_thu_giap":[["kim"],0,0,4,""],"item.thu_cot_dich":[["tho"],0,0,4,""],"item.kim_dao_muc_thu_kinh":[["moc"],0,37,4,""],"item.muc_yeu_kinh":[["tho"],0,33,3,""],"item.hac_van_toa_xa_lien":[["tho"],0.856,0,0,""],"item.doan_mai_te_kich":[["kim"],0.71,0,0,""],"item.tich_long_chan_hong":[["hoa"],0.705,0,0,""],"item.than_ha_xung_tran_hong":[["kim"],0.675,0,0,""],"item.van_dao_thu_doat":[["thuy"],0.657,0,0,""],"item.van_thu_te_minh":[["moc"],0.646,0,0,""],"item.phuc_thu_an_quyet":[["tho"],0.533,0,0,""],"item.bach_thu_linh_bai":[["tho"],0,0,6,""],"item.tich_long_ngu_lang_kinh":[["hoa"],0,55,2,""],"item.van_thu_quy_tong":[["moc"],0,47,3,""],"item.khu_yeu_tien":[["moc"],0.929,0,0,""],"item.van_yeu_phien":[["vo_sac"],0.92,0,0,""],"item.khon_yeu_tac":[["thuy"],0.874,0,0,""],"item.liet_lang_te_phe":[["hoa"],0.762,0,0,""],"item.van_thu_trieu_phong":[["phong"],0.401,0,0,""],"item.toa_lang_kim_hoan":[["hoa"],0,0,6,""],"item.thu_hoang_chan_kinh":[["moc"],0,66,5,""],"item.yeu_hoang_phien":[["vo_sac"],0.963,0,0,""],"item.thu_yeu_vong":[["kim"],0.88,0,0,""],"item.van_thu_sinh_hoan":[["moc"],0.443,0,0,""],"item.van_yeu_trieu_lenh":[["tho"],0,0,9,""],"item.huyen_ti_quyet":[["kim"],0,20,0,""],"item.moc_khoi_quyet":[["moc"],0,11,0,""],"item.nhiep_hach_thuat":[["kim"],0.9,0,0,""],"item.khoi_loi_ban":[["kim"],0.9,0,0,""],"item.khoi_ti_thoa":[["kim"],0.9,0,0,""],"item.thuc_khoi_chi":[["kim"],0.64,0,0,""],"item.khoi_loi_hien_than":[["tho"],0.396,0,0,""],"item.ngan_mong_khoi_kinh":[["thuy","hoa"],0,38,0,""],"item.tien_dao_khoi_tam_kinh":[["tho"],0,37,2,""],"item.bach_khoi_tam_kinh":[["tho"],0,30,0,""],"item.van_co_no":[["kim"],0.773,0,0,""],"item.khu_khoi_thuat":[["kim"],0.686,0,0,""],"item.kim_dao_khu_khoi_lenh":[["kim"],0.578,0,0,""],"item.mong_ti_khoi_tuyen":[["thuy"],0.563,0,0,""],"item.thiet_khoi_thu_quan":[["tho"],0.398,0,0,""],"item.bach_dao_khoi_lo":[["hoa"],0,0,5,""],"item.trieu_khu_khoi_hach":[["kim"],0,0,2,""],"item.bach_an_khoi_kinh":[["hoa"],0,55,0,""],"item.tao_hoa_khoi_kinh":[["kim"],0,44,0,""],"item.thien_la_khoi_vong":[["moc"],0.902,0,0,""],"item.van_khoi_trieu_tong":[["tho"],0.802,0,0,""],"item.ngan_ti_khien_hoan":[["kim"],0.76,0,0,""],"item.an_khoi_dot_sat":[["hoa"],0.723,0,0,""],"item.tien_dao_khoi_hach_lo":[["tho"],0,0,3,""],"item.cuu_chuyen_khoi_dien":[["kim","tho"],0,62,0,""],"item.huyen_thiet_khoi_giap":[["tho"],0,0,14,""],"item.thien_co_khoi_kinh":[["moc","hoa"],0,90,3,""],"item.ho_gia_khoi_ky":[["kim"],0.552,0,0,""],"item.tien_dan_luyen_the_kinh":[["thuy"],0,24,6,"b"],"item.xich_nham_doan_the_quyet":[["hoa","tho"],0,21,4,"b"],"item.loi_cuong_quyet":[["loi"],0,21,2,"b"],"item.kim_cang_quyet":[["kim"],0,20,2,"b"],"item.phuc_ho_quyen":[["kim"],1.069,0,0,"b"],"item.khai_bi_quyen":[["tho"],1.035,0,0,"b"],"item.toai_thach_quyen_sao":[["tho"],0.943,0,0,"b"],"item.cam_long_thu":[["vo_sac"],0.721,0,0,"b"],"item.ban_thach_ho_the":[["tho"],0.659,0,0,"b"],"item.bich_truc_bi_giap":[["thuy"],0,0,9,"b"],"item.kim_vu_sa_giap":[["kim"],0,0,7,"b"],"item.tho_linh_kinh":[["tho"],0,0,4,"b"],"item.ung_trao_cong":[["kim"],0.816,0,0,""],"item.thiet_sa_chuong":[["tho"],0.989,0,0,""],"item.hau_tho_quyet":[["tho"],0,0,2,"b"],"item.thuy_ha_luyen_than_kinh":[["kim","thuy"],0,38,5,"b"],"item.han_chung_thiet_cot_cong":[["thuy","kim"],0,37,6,"b"],"item.liet_hoa_doan_cot":[["hoa"],0,30,4,"b"],"item.phuong_duc_doat_khi":[["kim"],0.919,0,0,"b"],"item.trieu_am_toai_thach_quyen":[["kim"],0.884,0,0,"b"],"item.khai_son_chuy":[["tho"],0.84,0,0,"b"],"item.huyen_thiet_quyen_sao":[["kim"],0.81,0,0,"b"],"item.nghich_trieu_quyen":[["thuy"],0.806,0,0,"b"],"item.liet_dia_quyen":[["tho"],0.727,0,0,"b"],"item.quy_xa_trien_thu":[["tho","thuy"],0.662,0,0,"b"],"item.bich_truc_phan_chan":[["tho"],0.654,0,0,"b"],"item.han_chung_trao":[["thuy"],0.578,0,0,"b"],"item.trieu_khu_co_giap":[["kim"],0,0,11,"b"],"item.trong_son_quyet":[["tho"],0,0,6,"b"],"item.van_vu_tay_cot_kinh":[["moc","thuy"],0,55,10,"b"],"item.lac_thien_doan_cot_kinh":[["kim"],0,50,8,"b"],"item.ngu_nhac_luyen_than_kinh":[["tho"],0,45,8,"b"],"item.hon_nguyen_luyen_the_kinh":[["vo_sac"],0,44,6,"b"],"item.ngao_duong_han_trieu_chuong":[["thuy"],1.034,0,0,"b"],"item.dao_hai_chuy":[["thuy"],0.992,0,0,"b"],"item.tran_nhac_quyen":[["tho"],0.718,0,0,"b"],"item.huyen_vu_doi_son_quyen":[["tho"],0.706,0,0,"b"],"item.thiet_thu_than":[["moc"],0.683,0,0,"b"],"item.lac_thien_bat_dong_than":[["kim"],0.683,0,0,"b"],"item.long_tuong_ba_the":[["vo_sac"],0.536,0,0,"b"],"item.van_vu_thoa_y":[["thuy"],0,0,17,"b"],"item.o_kim_chien_giap":[["kim"],0,0,15,"b"],"item.huyen_vu_tran_hai_kinh":[["tho"],0,0,16,""],"item.cuu_do_hac_thach_khai":[["tho"],0,0,8,"b"],"item.huyen_quy_doan_the":[["thuy"],0,70,10,"b"],"item.toai_nhac_quyen":[["vo_sac"],0.727,0,0,"b"],"item.thai_son_ap_dinh":[["tho"],0.644,0,0,"b"],"item.huyen_vu_thoai_giap":[["tho","thuy"],0.631,0,0,"b"],"item.huyen_vu_chien_giap":[["thuy"],0,0,21,"b"],"item.huyen_vu_chan_kinh":[["thuy"],0,90,13,"b"],"item.thai_co_luyen_than":[["vo_sac"],0,90,12,"b"],"item.tran_hai_than_chuy":[["thuy"],0.992,0,0,"b"],"item.khai_thien_quyen":[["vo_sac"],0.747,0,0,"b"],"item.pha_son_than_quyen":[["tho"],0.615,0,0,"b"],"item.am_sat_quyet":[["thuy"],0,24,0,"t"],"item.huyet_ma_nghich_mach":[["hoa"],0,24,0,"t"],"item.thi_huyet_quyet":[["vo_sac"],0,14,0,"t"],"item.thuc_huyet_liem":[["kim"],1.035,0,0,"t"],"item.huyet_anh_chi":[["vo_sac"],1.035,0,0,"t"],"item.am_cot_kiem":[["kim"],1.035,0,0,"t"],"item.huyet_hoa_cham":[["hoa"],1.012,0,0,"t"],"item.huyet_diem_ma_trao":[["hoa"],0.736,0,0,"t"],"item.huyet_dang_tien":[["moc"],0.736,0,0,"t"],"item.cau_hon_toa":[["bang"],0.567,0,0,"t"],"item.lang_nha_chuy":[["kim"],0.943,0,0,""],"item.huyet_lang_chuy":[["kim"],0.897,0,0,""],"item.ma_ho_thon_sat_kinh":[["hoa"],0,40,8,"t"],"item.doat_nguyen_ma_kinh":[["vo_sac"],0,38,0,"t"],"item.huyet_trieu_quyet":[["thuy"],0,36,8,"t"],"item.doan_sinh_huyet_dao":[["vo_sac"],0.911,0,0,"t"],"item.huyet_trao_cong":[["vo_sac"],0.846,0,0,"t"],"item.ma_ho_doat_huyet_trao":[["vo_sac"],0.603,0,0,"t"],"item.huyet_sat_phien":[["hoa"],0.592,0,0,"t"],"item.hoa_huyet_dai_phap":[["vo_sac"],0.524,0,0,"t"],"item.tu_la_huyet_kinh":[["kim"],0,55,10,"t"],"item.huyet_ha_ma_kinh":[["hoa"],0,55,10,"t"],"item.dang_cot_huyet_kinh":[["moc","tho"],0,55,8,"t"],"item.huyet_sat_phan_thien_cong":[["vo_sac"],0,50,0,"t"],"item.huyet_mang_kinh":[["hoa"],0.837,0,0,"t"],"item.phe_than_huyet_chuong":[["tho"],0.763,0,0,"t"],"item.huyet_thu_ma_cong":[["moc"],0.708,0,0,"t"],"item.xa_cot_huyet_truong":[["moc","tho"],0.708,0,0,"t"],"item.huyet_phuoc_chu":[["thuy"],0.683,0,0,"t"],"item.huyet_anh_thu":[["kim"],0.681,0,0,"t"],"item.huyet_nguc_cot_dao":[["vo_sac"],0.646,0,0,"t"],"item.huyet_tri_ky":[["hoa"],0.644,0,0,"t"],"item.phe_huyet_ma_dao":[["kim","hoa"],0.626,0,0,"t"],"item.thau_thien_huyet_thu":[["vo_sac"],0.581,0,0,"t"],"item.bach_thu_huyet_chau":[["vo_sac"],0,0,16,"t"],"item.cuu_u_han_ma_kinh":[["bang"],0,75,3,"t"],"item.kim_huyet_ma_kinh":[["kim"],0,75,8,"t"],"item.thi_huyet_ma_thuong":[["hoa"],0.883,0,0,"t"],"item.huyet_lao_ma_cong":[["thuy"],0.756,0,0,"t"],"item.huyet_luong_tran_quan_ky":[["vo_sac"],0.719,0,0,"t"],"item.xich_luyen_ma_dao":[["hoa"],0.718,0,0,"t"],"item.huyet_ha_phien":[["hoa"],0.633,0,0,"t"],"item.thon_huyet_ma_chuong":[["hoa"],0.561,0,0,"t"],"item.bat_tu_huyet_than":[["tho"],0.473,0,0,"t"],"item.huyet_hai_ma_dinh":[["tho"],0.33,0,0,"t"],"item.thien_ma_chan_kinh":[["vo_sac"],0,100,0,"t"],"item.huyet_tuyen_ma_binh":[["thuy"],0.727,0,0,"t"],"item.tu_la_sat_kiem":[["vo_sac"],0.718,0,0,"t"],"item.xich_uyen_ma_kiem":[["hoa"],0.655,0,0,"t"],"item.thien_ma_an":[["vo_sac"],0.62,0,0,"t"],"item.truong_sinh_huyet_kinh":[["moc"],0.493,0,0,"t"],"item.huyet_son_ma_than":[["tho"],0.48,0,0,"t"],"item.huyet_ma_thien_dao":[["kim"],0.468,0,0,"t"],"item.u_chung_tran_thi_quyet":[["thuy"],0,24,6,"t"],"item.luyen_thi_bi_luc":[["thuy"],0,21,2,"t"],"item.duong_thi_quyet":[["tho"],0,12,3,"t"],"item.thi_cot_tien":[["kim"],1.05,0,0,"t"],"item.am_thi_trao":[["tho"],1.035,0,0,"t"],"item.that_tinh_quan_dinh":[["kim"],0.816,0,0,"t"],"item.thu_thi_an":[["tho"],0.81,0,0,"t"],"item.thi_doc_am_chuong":[["thuy"],0.667,0,0,"t"],"item.am_hoe_con":[["moc"],0.589,0,0,"t"],"item.thi_no_chu":[["hoa"],0.576,0,0,"t"],"item.tu_am_bai":[["thuy"],0,0,3,"t"],"item.thi_sat_chan_kinh":[["tho"],0,33,5,"t"],"item.thiet_giap_thi_cong":[["tho"],0,30,12,"t"],"item.duong_thi_quan":[["tho"],0.936,0,0,"t"],"item.u_chung_khu_thi_lenh":[["tho"],0.815,0,0,"t"],"item.thi_du_dang":[["hoa"],0.734,0,0,"t"],"item.thi_vuong_hieu_lenh":[["thuy"],0.646,0,0,"t"],"item.am_diem_han_thi_chuong":[["hoa"],0.645,0,0,"t"],"item.hac_sat_thi_giap":[["tho"],0.48,0,0,"t"],"item.cuu_u_thi_kinh":[["tho","thuy"],0,48,8,"t"],"item.han_thi_chuong":[["bang"],0.938,0,0,"t"],"item.thi_vuong_quyen":[["tho"],0.936,0,0,"t"],"item.thi_sat_trao":[["kim"],0.72,0,0,"t"],"item.thi_hoang_an":[["tho"],0.646,0,0,"t"],"item.khu_thi_linh":[["tho"],0.565,0,0,"t"],"item.kim_lu_ngoc_y":[["tho"],0.526,0,0,"t"],"item.huyen_am_thi_dinh":[["tho","thuy"],0,0,7,"t"],"item.bat_hu_thi_kinh":[["tho"],0,66,10,"t"],"item.thi_vuong_cot_truong":[["tho"],0.986,0,0,"t"],"item.phi_cuong_trao":[["kim"],0.738,0,0,"t"],"item.van_thi_doc_vu":[["moc"],0.58,0,0,"t"],"item.phan_thi_quyet":[["hoa"],0.58,0,0,"t"],"item.bang_thi_cot_kiem":[["bang"],0.741,0,0,"t"],"item.thi_hong_cong":[["kim"],0.56,0,0,"t"],"item.cuu_am_thi_quan":[["tho","thuy"],0,0,12,"t"],"item.co_long_hoa_huyet_kinh":[["thuy"],0,26,8,"t"],"item.quy_nguyen_doc_kinh":[["thuy"],0,22,0,"t"],"item.bach_trung_kinh":[["thuy"],0,21,0,""],"item.luyen_doc_quyet":[["moc"],0,13,2,"t"],"item.duong_co_quyet":[["moc"],0,12,0,""],"item.tho_phong_sao":[["tho"],1.111,0,0,"t"],"item.thanh_xa_cham":[["moc"],1.069,0,0,"t"],"item.doc_bi_cong":[["tho"],0.936,0,0,"t"],"item.thu_co_an":[["moc"],0.9,0,0,""],"item.doc_diem_lo":[["hoa"],0.805,0,0,"t"],"item.co_dinh":[["moc"],0.793,0,0,"t"],"item.bich_ngoc_ngung_doc_chi":[["thuy"],0.793,0,0,"t"],"item.hac_sa_doc_chuong":[["moc"],0.77,0,0,"t"],"item.hu_thuy_chuong":[["thuy"],0.77,0,0,"t"],"item.thuc_giap_tan":[["kim"],0.754,0,0,"t"],"item.duong_co_ung":[["thuy"],0,0,6,""],"item.ham_doc_chau":[["thuy"],0,0,6,"t"],"item.bich_lan_doc_cham":[["moc"],0.805,0,0,""],"item.thien_ngoc_han_tuy_kinh":[["thuy"],0,37,4,"t"],"item.doc_co_chan_kinh":[["moc"],0,33,0,"t"],"item.lam_chuong_tam_kinh":[["tho"],0,30,3,"t"],"item.tu_cot_thuc_giap_cong":[["tho","kim"],0.811,0,0,"t"],"item.hu_cot_ma_trao":[["moc"],0.78,0,0,"t"],"item.phe_tam_doc_chi":[["moc"],0.764,0,0,"t"],"item.tu_cot_doc_cham":[["kim"],0.763,0,0,"t"],"item.bach_co_phe_than":[["moc"],0.657,0,0,"t"],"item.huyet_co_bi_kinh":[["thuy"],0.562,0,0,"t"],"item.ngo_cong_cau":[["moc"],0.561,0,0,"t"],"item.doc_hat_cong":[["hoa"],0.552,0,0,"t"],"item.giao_huyet_doc_trao":[["thuy"],0.551,0,0,"t"],"item.bach_co_sao":[["moc"],0,0,11,""],"item.thuc_doc_tam_kinh":[["thuy"],0,50,4,"t"],"item.co_mau_tam_kinh":[["thuy"],0,48,3,""],"item.ngu_chuong_huyen_cong":[["tho"],0.811,0,0,"t"],"item.ngoc_toai_doc_bao":[["thuy"],0.745,0,0,"t"],"item.thien_ngoc_doc_ho":[["thuy"],0.684,0,0,"t"],"item.van_doc_kim_than":[["kim"],0.624,0,0,"t"],"item.van_co_phien":[["moc"],0.589,0,0,"t"],"item.that_bo_doc_kiem":[["kim"],0.561,0,0,"t"],"item.van_doc_phien":[["moc"],0.547,0,0,"t"],"item.van_trung_qua_canh":[["moc"],0.442,0,0,"t"],"item.ngu_co_dich":[["thuy"],0.405,0,0,"t"],"item.co_huyet_phan_bo":[["thuy"],0.283,0,0,"t"],"item.kim_tam_tam_kinh":[["kim"],0,72,8,"t"],"item.van_co_thien_kinh":[["moc"],0,66,6,"t"],"item.doc_long_tho_tuc":[["moc"],0.547,0,0,"t"],"item.bich_thiem_boi":[["thuy"],0,0,20,"t"],"item.phan_doc_chan_kinh":[["hoa"],0,95,10,"t"],"item.hoa_cot_than_chuong":[["moc"],0.645,0,0,"t"],"item.cuu_doc_thien_la":[["moc"],0.414,0,0,"t"],"item.thai_chung_an_tinh_quyet":[["hoa"],0,26,0,"t"],"item.tinh_hoa_kinh":[["hoa"],0,22,0,"t"],"item.hop_hoan_tam_kinh":[["vo_sac"],0,13,0,"t"],"item.phong_nguyet_quyet":[["phong"],0,12,0,"t"],"item.hop_hoan_huong_nang":[["moc"],0,4,0,"t"],"item.lac_anh_cham":[["kim"],1.143,0,0,"t"],"item.phi_thoa_thuat":[["kim"],1.035,0,0,"t"],"item.hoi_mau_thuat":[["moc"],0.73,0,0,"t"],"item.thai_hoa_quyet":[["thuy"],0.592,0,0,"t"],"item.me_hon_huong_quyet":[["moc"],0.581,0,0,"t"],"item.bang_co_ngoc_cot":[["bang"],0.576,0,0,"t"],"item.long_phuong_hong_chuc":[["hoa"],0.563,0,0,"t"],"item.that_thai_hong_lang":[["moc"],0.552,0,0,"t"],"item.am_duong_giao_thai_kinh":[["moc"],0,35,0,"t"],"item.huyen_tan_kinh":[["tho"],0,33,4,"t"],"item.uyen_uong_boi":[["thuy"],0,4,0,"t"],"item.tuy_huong_phong_linh":[["phong"],0.756,0,0,"t"],"item.thai_chung_doat_tinh":[["hoa"],0.693,0,0,"t"],"item.mi_anh_toa_tam_dao":[["kim"],0.669,0,0,"t"],"item.dien_mau_quyet":[["loi"],0.583,0,0,"t"],"item.nghe_thuong_mi_vu":[["thuy"],0.567,0,0,"t"],"item.hong_tran_dao_tam_kinh":[["kim","hoa"],0,55,0,"t"],"item.nguyet_hoa_luyen_hinh":[["thuy"],0,48,0,"t"],"item.uyen_uong_song_dao":[["kim","hoa"],0.902,0,0,"t"],"item.hong_phan_kho_lau":[["vo_sac"],0.652,0,0,"t"],"item.tuy_hoa_doat_hon_dao":[["hoa"],0.607,0,0,"t"],"item.me_tinh_kinh":[["thuy"],0.584,0,0,"t"],"item.phuong_cau_hoang_quyet":[["hoa"],0.545,0,0,"t"],"item.tang_kieu_quyet":[["kim"],0.535,0,0,"t"],"item.giao_boi_ngoc_tran":[["tho"],0.493,0,0,"t"],"item.thien_ho_mi_anh":[["thuy"],0.545,0,0,"t"],"item.hong_loan_thien_ti":[["moc"],0.499,0,0,"t"],"item.van_hoa_quy_nguyen_kinh":[["thuy"],0,92,4,"t"],"item.dao_hoa_mi_phien":[["moc"],0.756,0,0,"t"],"item.hong_tran_nghiep_hoa":[["hoa"],0.5,0,0,"t"],"item.luyen_hon_quyet":[["bang"],0,20,0,"t"],"item.thuc_hon_quyet":[["moc"],0,20,3,"t"],"item.minh_phach_quyet":[["thuy"],0,13,0,"t"],"item.duong_hon_quyet":[["thuy"],0,12,0,"t"],"item.bach_cot_dich":[["kim"],1.106,0,0,"t"],"item.am_hon_cham":[["thuy"],1.05,0,0,"t"],"item.quy_hoa_chu":[["hoa"],1.035,0,0,"t"],"item.quy_anh_bo":[["phong"],0.936,0,0,"t"],"item.han_phach_chu":[["bang"],0.853,0,0,"t"],"item.chieu_hon_linh":[["thuy"],0.816,0,0,"t"],"item.khoc_tang_bong":[["moc"],0.816,0,0,"t"],"item.nhiep_hon_thuat":[["thuy"],0.81,0,0,"t"],"item.toai_phach_chi":[["kim"],0.69,0,0,"t"],"item.quy_tinh_dang":[["moc"],0.649,0,0,"t"],"item.duong_quy_kinh":[["thuy"],0,30,0,"t"],"item.luyen_phach_tam_kinh":[["hoa"],0,30,0,"t"],"item.vo_thuong_thu":[["kim"],0.92,0,0,"t"],"item.cot_lao_khon_hon":[["moc"],0.738,0,0,"t"],"item.quy_tinh_phe_hon":[["vo_sac"],0.707,0,0,"t"],"item.toai_hon_dinh":[["bang"],0.616,0,0,"t"],"item.quy_phong_quyet":[["phong"],0.61,0,0,"t"],"item.huyet_hon_linh":[["hoa"],0.507,0,0,"t"],"item.da_hanh_quyet":[["tho"],0.493,0,0,"t"],"item.thieu_hon_quyet":[["hoa"],0.429,0,0,"t"],"item.le_quy_dien":[["tho"],0,0,7,"t"],"item.cuu_cot_duong_hon_kinh":[["thuy"],0,55,0,"t"],"item.phong_do_chan_kinh":[["tho"],0,50,4,"t"],"item.bach_quy_chan_kinh":[["bang"],0,45,0,"t"],"item.cuu_cot_cau_hon":[["thuy"],0.799,0,0,"t"],"item.chan_hon_loi_phap":[["loi"],0.762,0,0,"t"],"item.phan_quan_but":[["thuy"],0.74,0,0,"t"],"item.cuu_cot_hon_co":[["thuy","moc"],0.721,0,0,"t"],"item.bach_quy_phien":[["bang"],0.708,0,0,"t"],"item.quy_than_phu_the":[["moc"],0.659,0,0,"t"],"item.bich_lan_quy_dang":[["hoa"],0.616,0,0,"t"],"item.quy_khoc_thuat":[["bang"],0.549,0,0,"t"],"item.nhiep_hon_dai_phap":[["vo_sac"],0.494,0,0,"t"],"item.u_minh_quy_dien":[["thuy"],0,65,0,"t"],"item.tang_hon_chung":[["kim"],0.792,0,0,"t"],"item.van_hon_chu":[["vo_sac"],0.741,0,0,"t"],"item.han_hon_kinh":[["bang"],0.492,0,0,"t"],"item.hoang_tuyen_quy_kinh":[["thuy"],0,88,0,"t"],"item.u_minh_quy_liem":[["am"],0.665,0,0,"t"],"item.van_quy_phien":[["vo_sac"],0.644,0,0,"t"],"item.am_hoa_chan_kinh":[["hoa"],0.568,0,0,"t"],"item.van_hon_phien":[["phong"],0.397,0,0,"t"],"item.xich_duong_cong":[["hoa"],0,20,5,""],"item.liet_hoa_quyet":[["hoa"],0,13,3,""],"item.liet_diem_chuong":[["hoa"],0.95,0,0,""],"item.chu_gia_xich_tuoc_chi":[["hoa"],0.885,0,0,""],"item.cuu_chuyen_huyen_hoa_cong":[["hoa"],0,35,2,""],"item.hoa_van_chuong":[["hoa"],0.885,0,0,""],"item.hoa_phuong_niet_ban_kinh":[["hoa"],0,45,8,""],"item.cuu_duong_chan_kinh":[["hoa"],0,75,14,""],"item.ly_hoa_chan_luc":[["hoa"],0,70,7,""],"item.chuc_dung_hoa_dien":[["hoa"],0,90,14,""],"item.phan_thien_chan_hoa":[["hoa"],0.623,0,0,""],"item.luoc_anh_quyet":[["phong"],0,20,0,""],"item.truy_hon_tieu":[["kim"],0.908,0,0,""],"item.tu_ly_tien":[["kim"],0.908,0,0,""],"item.phong_hau_thu":[["kim"],0.793,0,0,""],"item.truy_menh_an":[["am"],0.697,0,0,""],"item.doan_hau_chuy":[["kim"],0.653,0,0,""],"item.vo_anh_ngoa":[["phong"],0.589,0,0,""],"item.tuyet_menh_thu":[["kim"],0.486,0,0,""],"item.u_tung_tam_kinh":[["am"],0,62,0,""],"item.huyet_anh_bo":[["phong"],0.598,0,0,""],"item.da_hanh_y":[["thuy"],0,0,14,""],"item.vo_anh_sat_kinh":[["am"],0.593,0,0,""],"item.tuyet_menh_ti":[["kim"],0.503,0,0,""]}};
  const MAU_TEN = { dan: 'Đan', am: 'Âm', kiem: 'Kiếm', khi: 'Khí', phu: 'Phù', tran: 'Trận', phat: 'Phật', ngu_thu: 'Ngự thú', khoi_loi: 'Khôi lỗi', the: 'Thể', ma: 'Ma', thi: 'Thi', doc: 'Độc cổ', hop_hoan: 'Hợp hoan', quy: 'Quỷ', hoa_phap: 'Hỏa', loi_phap: 'Lôi', bang_phap: 'Băng', am_sat: 'Thích khách' };
  const MAU_GD = ['', 'Luyện Khí', 'Trúc Cơ', 'Kết Đan', 'Nguyên Anh', 'Hóa Thần'];
  const MAU_VAI = (v) => v === 'tl' ? 'Tâm pháp tu luyện' : v === 'atk' ? 'Chiêu chủ lực' : v === 'def' ? 'Hộ thân' : /^bo:/.test(v) ? 'Bộ ' + v.slice(3) : v;
  const MAU_BAC = ['Tạp dịch', 'Ngoại môn', 'Nội môn', 'Chân truyền', 'Trưởng lão']; const MAU_GRADE = [0, 2, 4, 5, 5];   /* = PHAM_CAP_BAC của game (đã kiểm code 0.3.2, hàm M2) */
  const mauGd = (cg) => Math.max(1, Math.min(5, Number(cg) || 0));   /* Phàm Nhân dùng mẫu Luyện Khí */
  const MAU_C = { k: '', v: null };
  /* tm4-1030 (Huy): build mẫu đọc từ repo (data/build-mau.json) để đổi build mẫu không cần ra bản mod mới. Bản nhúng ở trên là dự phòng khi offline / tệp repo hỏng.
     Kiểm: schema 1, mau = {phái: {'1'..'5': [[id, vai], ...]}}, src = {id: chuỗi}. Cache localStorage, hạn 6 giờ. Tắt bằng CFG.mauRepo = false. */
  const MAU_URL = 'https://raw.githubusercontent.com/JimmyHuy-Network/van-kiep-tu-tien-mods/main/data/build-mau.json';
  const MAU_HAN = 6 * 3600e3;
  let BUILD_MAU = BUILD_MAU_NHUNG;
  const MAU_NGUON = { tu: 'nhung', ngay: '', taiLuc: 0, loi: '', dangTai: false };
  function mauHopLe(d) { if (!d || typeof d !== 'object' || d.schema !== 1 || !d.mau || typeof d.mau !== 'object' || (d.src && typeof d.src !== 'object')) return 'sai định dạng (schema)';
    let n = 0; for (const [k, st] of Object.entries(d.mau)) { if (!/^[a-z_]+$/.test(k) || !st || typeof st !== 'object') return 'phái ' + k + ' sai';
      for (const [g, ds] of Object.entries(st)) { if (!/^[1-5]$/.test(g) || !Array.isArray(ds)) return 'giai đoạn ' + k + '/' + g + ' sai';
        for (const x of ds) { if (!Array.isArray(x) || typeof x[0] !== 'string' || !/^item\./.test(x[0]) || typeof x[1] !== 'string') return 'món ở ' + k + '/' + g + ' sai'; n++; } } }
    if (d.ung !== undefined) { if (!d.ung || typeof d.ung !== 'object' || !d.it || typeof d.it !== 'object') return 'ung/it sai';
      for (const [k, st] of Object.entries(d.ung)) for (const [g, ds] of Object.entries(st || {})) { if (!/^[1-5]$/.test(g) || !Array.isArray(ds)) return 'ung ' + k + '/' + g + ' sai';
        for (const x of ds) if (!Array.isArray(x) || typeof x[0] !== 'string' || typeof x[1] !== 'string' || !Array.isArray(d.it[x[0]])) return 'ung ' + k + '/' + g + ' thiếu it'; } }
    return n >= 10 ? '' : 'quá ít món (' + n + ')'; }
  function mauDung(d, tu, taiLuc) { BUILD_MAU = { mau: d.mau, src: d.src || {}, ung: d.ung || null, it: d.it || null }; Object.assign(MAU_NGUON, { tu, ngay: String(d.ngay || ''), taiLuc: taiLuc || 0 }); MAU_C.k = ''; safe(() => { KM_TD.bk = ''; }); }
  safe(() => { const c = lsGet('buildMau', null); if (c && c.d && !mauHopLe(c.d)) mauDung(c.d, 'repo', c.t); });   /* lần trước đã tải: dùng ngay, không chờ mạng */
  async function mauTaiRepo(ep) { if (CFG.mauRepo === false || MAU_NGUON.dangTai) return false; if (!ep && MAU_NGUON.tu === 'repo' && Date.now() - MAU_NGUON.taiLuc < MAU_HAN) return false;
    MAU_NGUON.dangTai = true;
    try { const r = await fetch(MAU_URL + '?t=' + Date.now(), { cache: 'no-store' }); if (!r.ok) throw new Error('HTTP ' + r.status);
      const d = await r.json(); const loi = mauHopLe(d); if (loi) throw new Error(loi);
      const t = Date.now(); lsSet('buildMau', { t, d }); mauDung(d, 'repo', t); MAU_NGUON.loi = ''; act('build mẫu: tải từ repo, dữ liệu ' + (d.ngay || '?')); return true;
    } catch (e) { MAU_NGUON.loi = String((e && e.message) || e).slice(0, 120); act('build mẫu: không tải được (' + MAU_NGUON.loi + '), dùng ' + (MAU_NGUON.tu === 'repo' ? 'bản đã lưu' : 'bản nhúng')); return false;
    } finally { MAU_NGUON.dangTai = false; } }
  setTimeout(() => { safe(() => mauTaiRepo(false)); }, 4000); setInterval(() => { safe(() => mauTaiRepo(false)); }, 30 * 60e3);
  const mauNguonTxt = () => (MAU_NGUON.tu === 'repo' ? 'Build mẫu từ repo' + (MAU_NGUON.ngay ? ' (dữ liệu ' + MAU_NGUON.ngay + ')' : '') + ', tải lúc ' + new Date(MAU_NGUON.taiLuc).toLocaleString('vi-VN') : 'Build mẫu nhúng trong mod (chưa tải được bản trên repo)') + (MAU_NGUON.loi ? ' · lỗi lần tải gần nhất: ' + MAU_NGUON.loi : '') + (CFG.mauRepo === false ? ' · đã tắt tải từ repo' : '');
  function mauPhai(ctx) { const nv = ctx.run.nhanVat; const M = BUILD_MAU.mau; let k = CFG.kmMauPhai && M[CFG.kmMauPhai] ? CFG.kmMauPhai : ''; let tu = k ? 'bạn chọn' : '';
    if (!k) { const d = CFG.kmDuong || safe(() => fn('character/path', 'styleOf')(nv), null); const k2 = d ? String(d).replace(/^school\./, '') : ''; if (M[k2]) { k = k2; tu = CFG.kmDuong ? 'theo Đường tu đã chọn' : 'game tự nhận đường tu'; } }
    if (!k) { const t = safe(() => rrTm(ctx.run), null); if (t && t.phai && M[t.phai]) { k = t.phai; tu = 'theo phái của tông'; } }
    return k ? { k, tu } : null; }
  /* tm4-1315 (Huy: build mẫu tính cả tư chất). Theo code game 0.3.2:
     - linh căn (và thể chất ép Băng/Ám) quyết định MÀU ô kinh mạch (nv.kinhMach.mau); mảnh nhân 0,85 + 0,45 × khớp (đúng màu 1, cùng gốc/ô Vô sắc 0,5, khác 0; mảnh Vô sắc: ô Vô sắc 1, ô màu 0,5). Hệ số này nhân cả chiêu lẫn bị động (tu luyện…).
     - thể chất dac_tinh.uy_luc_he[hệ] (+ huyết mạch) nhân uy chiêu cùng hệ; kiem_uy_luc nhân chiêu món nhãn kiếm; the_uy_luc nhân sức thể tu.
     - phan_phe (phản phệ tà công, Liệt Dương 1,5, Huyền Vũ/Hoang Cổ 0,5) không đổi sức mạnh mà gây phản phệ trong trận → chỉ ghi chú ở bảng, không tính điểm.
     Đọc màu ô thật của nhân vật (ô đã thông), nên tính cả đổi màu ô. Chọn lại 2 tâm pháp / 3 chiêu / 1 hộ thân từ ứng viên rộng (BUILD_MAU.ung) theo điểm × hệ số; bộ giữ nguyên. */
  const MAU_NSI = { loi: 'moc', phong: 'moc', bang: 'thuy', am: 'thuy' }; const mauGoc = (h) => MAU_NSI[h] || h;
  const MAU_HE = { kim: 'Kim', moc: 'Mộc', thuy: 'Thủy', hoa: 'Hỏa', tho: 'Thổ', loi: 'Lôi', bang: 'Băng', phong: 'Phong', am: 'Ám', vo_sac: 'Vô sắc' };
  function mauTuChat(ctx) { const nv = ctx.run.nhanVat; const km = nv.kinhMach || {}; const mau = km.mau || []; const tt = km.trangThai || []; const dem = {}; let n = 0;
    for (const lop of [['thong'], ['thong', 'tac']]) { for (let i = 0; i < mau.length; i++) if (lop.includes(tt[i])) { dem[mau[i]] = (dem[mau[i]] || 0) + 1; n++; } if (n >= 6) break; for (const k of Object.keys(dem)) delete dem[k]; n = 0; }
    const tc = safe(() => ctx.content.theChat.get(nv.theChat), null); const dt = (tc && tc.dac_tinh) || {};
    const hm = safe(() => { if (!nv.bloodline) return null; for (const x of ctx.content.theChat.values()) if (x.huyet_mach && x.huyet_mach.toc === nv.bloodline) return x.huyet_mach; return null; }, null);
    const share = (c) => (n ? (dem[c] || 0) / n : 0);
    const chinh = Object.entries(dem).filter(([c]) => c !== 'vo_sac').sort((a2, b2) => b2[1] - a2[1]).slice(0, 3).map(([c, v]) => (MAU_HE[c] || c) + ' ' + Math.round((v / n) * 100) + '%');
    return { dem, n, share, dt, hm, ten: (tc && tc.ten) || '', chinh, pp: dt.phan_phe ?? 1, key: (nv.theChat || '') + '|' + (nv.bloodline || '') + '|' + Object.entries(dem).sort().map(([c, v]) => c + v).join(',') }; }
  function mauHop(T, h) { if (h === 'vo_sac') return T.share('vo_sac') >= 0.15 ? 1 : 0.5; if (T.share(h) >= 0.15) return 1;
    const gan = Object.keys(T.dem).filter((c) => c !== h && (c === 'vo_sac' || mauGoc(c) === mauGoc(h))).reduce((s, c) => s + T.share(c), 0); return gan >= 0.15 ? 0.5 : 0; }
  function mauHeSo(T, meta) { const hs = (meta[0] && meta[0].length) ? meta[0] : ['vo_sac']; const co = meta[4] || ''; const ly = [];
    const m = hs.reduce((s, h) => s + mauHop(T, h), 0) / hs.length; let f = 0.85 + 0.45 * m; ly.push('màu ×' + f.toFixed(2)); let fc = f;
    const uy = Math.max(0, ...hs.map((h) => ((T.dt.uy_luc_he || {})[h] || 0) + (((T.hm || {}).uy_luc_he || {})[h] || 0))); if (uy > 0 && (meta[1] || 0) > 0) { fc *= 1 + uy; ly.push(hs.map((h) => MAU_HE[h] || h).join('/') + ' +' + Math.round(uy * 100) + '% (thể chất)'); }
    if (co.includes('k') && T.dt.kiem_uy_luc) { fc *= 1 + T.dt.kiem_uy_luc; ly.push('kiếm +' + Math.round(T.dt.kiem_uy_luc * 100) + '%'); }
    if (co.includes('b') && T.dt.the_uy_luc) { fc *= 1 + T.dt.the_uy_luc; ly.push('thể tu +' + Math.round(T.dt.the_uy_luc * 100) + '%'); }
    return { f, fc, ly: ly.join(', ') }; }
  function mauChon(T, ung, it, tongKhac) { const L = (ung || []).filter(([id]) => !tongKhac(id) && it[id]); const out = []; const da = new Set(); let bo = 0;
    const lay = (vai, n, diem) => { const c = L.filter((x) => x[1] === vai).map(([id]) => { const hs = mauHeSo(T, it[id]); return { id, d: diem(it[id], hs), ly: hs.ly }; }).filter((x) => x.d > 0).sort((a2, b2) => b2.d - a2.d);
      for (const x of c) { if (out.filter((y) => y.vai === vai).length >= n) break; if (da.has(x.id)) continue; da.add(x.id); out.push({ id: x.id, vai, ly: x.ly }); } };
    lay('tl', 2, (m, hs) => (m[2] || 0) * hs.f); lay('atk', 3, (m, hs) => (m[1] || 0) * hs.fc); lay('def', 1, (m, hs) => (m[3] || 0) * hs.f);
    for (const [id, vai] of (ung || [])) if (/^bo:/.test(vai)) { if (tongKhac(id)) { bo++; continue; } out.push({ id, vai, ly: '' }); }
    return out; }
  function mauCua(ctx) { if (!ctx || CFG.kmMau === false) return null; const nv = ctx.run.nhanVat; const p = mauPhai(ctx); if (!p) return null; const gd = mauGd(nv.canhGioi);
    const tmM = safe(() => rrTm(ctx.run), null); const tmTen = tmM && tmM.co && tmM.ten ? norm(tmM.ten) : '';   /* tm4-1015: món thuộc riêng bảo khố tông KHÁC (game: item.thuoc, chỉ lên kệ tông đó) thì không lấy được → bỏ khỏi mẫu khi đã có tông */
    const tongKhac = (id) => { if (!tmTen) return false; const m = /Bảo khố ([^;]+)/.exec(BUILD_MAU.src[id] || ''); return !!m && norm(m[1].trim()) !== tmTen; };
    const T = CFG.mauTuChat !== false && BUILD_MAU.ung && BUILD_MAU.it ? safe(() => mauTuChat(ctx), null) : null;
    const key = p.k + '|' + p.tu + '|' + gd + '|' + tmTen + '|' + (T ? T.key : '-'); if (MAU_C.k === key) return MAU_C.v; const map = new Map(); const ds = []; let boTong = 0;
    for (const g of [gd, gd + 1]) { const U = T && BUILD_MAU.ung[p.k] && BUILD_MAU.ung[p.k][g];
      if (U) { for (const x of mauChon(T, U, BUILD_MAU.it, tongKhac)) { ds.push({ ...x, gd: g }); if (!map.has(x.id)) map.set(x.id, { vai: x.vai, gd: g }); } boTong += U.filter(([id]) => tongKhac(id)).length; continue; }
      for (const [id, vai] of (BUILD_MAU.mau[p.k][g] || [])) { if (tongKhac(id)) { boTong++; continue; } ds.push({ id, vai, gd: g }); if (!map.has(id)) map.set(id, { vai, gd: g }); } }
    const ten = safe(() => ctx.content.schools.get('school.' + p.k)?.ten, null) || MAU_TEN[p.k] || p.k;
    MAU_C.k = key; MAU_C.v = { k: p.k, tu: p.tu, ten, gd, ds, map, boTong, tc: T ? { ten: T.ten, chinh: T.chinh, pp: T.pp } : null }; return MAU_C.v; }
  const mauNhan = (M, id) => { const x = M && M.map.get(id); return x ? '📘 Thuộc build mẫu ' + M.ten + ' · ' + MAU_GD[x.gd] + ' (' + MAU_VAI(x.vai) + ')' + (x.gd > M.gd ? ', cảnh giới sau' : '') : ''; };
  /* nguồn theo wiki + suy luận bậc tông cần (phẩm ≤ grade[bậc]) */
  function mauNguonWiki(ctx, id) { const s = BUILD_MAU.src[id] || ''; const m = /Bảo khố ([^;]+)/.exec(s); const tm = safe(() => rrTm(ctx.run), null); const pc = safe(() => ctx.content.items.get(id)?.pham_cap, 0) || 0;
    let bac = -1; for (let r = 0; r < MAU_GRADE.length; r++) if (MAU_GRADE[r] >= pc) { bac = r; break; }
    const bacTxt = bac >= 0 ? 'có lẽ cần bậc ' + MAU_BAC[bac] + ' trở lên (đoán theo phẩm ' + (PHAM[pc] || pc) + ')' : 'phẩm ' + (PHAM[pc] || pc) + ' có lẽ không đổi được';
    if (m) { const ten = m[1].trim(); const minh = !!(tm && tm.co && tm.ten && norm(tm.ten) === norm(ten)); const cb = safe(() => ctx.run.tongMon.capBac, null);
      return { loai: 'kho', minh, txt: '🏯 Bảo khố ' + ten + (minh ? ' (tông mình, đổi ở Tàng Kinh Các bằng CH)' : ' (tông khác)') + ' · ' + bacTxt + (minh && typeof cb === 'number' ? ' · bạn đang là ' + (MAU_BAC[cb] || 'bậc ' + cb) : '') + (s.replace(m[0], '').replace(/^[;\s]+/, '') ? ' · khác: ' + s.replace(m[0], '').replace(/^[;\s]+/, '') : '') }; }
    return s ? { loai: 'khac', txt: '📜 ' + s } : { loai: 'khong', txt: '❓ wiki không ghi nguồn (có thể ở hàng ngẫu nhiên của tiệm hoặc phần thưởng)' }; }
  function mauPanel(ctx, again) { const M = mauCua(ctx); const nv = ctx.run.nhanVat; const ct = ctx.content;
    const gan = new Set((nv.kinhMach.manh || []).map((q) => q.item)); const tui = (id) => (nv.tuiDo || {})[id] > 0; const bIds = new Set(safe(() => buildIds(), []) || []);
    const sel = el('select', 'padding:4px 8px'); for (const [v, t] of [['', 'Tự nhận'], ...Object.keys(BUILD_MAU.mau).map((k) => [k, safe(() => ct.schools.get('school.' + k)?.ten, null) || MAU_TEN[k] || k])]) { const o = el('option', null, t); o.value = v; if ((CFG.kmMauPhai || '') === v) o.selected = true; sel.append(o); }
    sel.onchange = () => { CFG.kmMauPhai = sel.value || null; MAU_C.k = ''; MUA.combo = null; KM_TD.bk = ''; saveCfg(); again(); };
    const box = el('div', 'display:grid;gap:4px'); box.append(hang('Phái của build mẫu', 'Tự nhận: theo Đường tu ở ⚙ Cách xếp, không có thì đường tu game tự nhận, không có nữa thì phái của tông đang ở.', sel));
    box.append(el('div', S.sub, '📥 ' + mauNguonTxt()), row(btn(MAU_NGUON.dangTai ? 'Đang tải…' : '📥 Tải lại build mẫu từ repo', async () => { const ok = await mauTaiRepo(true); toast(ok ? 'Đã tải build mẫu mới từ repo.' : 'Không tải được build mẫu: ' + (MAU_NGUON.loi || 'đã tắt') + '. Vẫn dùng bản đang có.'); again(); }, 'nut-nho')));
    if (!M) { box.append(el('div', S.sub, 'Chưa xác định được phái (chưa có đường tu, chưa vào tông). Chọn tay ở trên.')); return box; }
    box.append(el('div', S.sub, 'Phái ' + M.ten + ' (' + M.tu + ') · đang ' + MAU_GD[M.gd] + '. Nguồn: wiki cộng đồng 0.3.2; điểm chiêu là ước lượng; bậc tông cần theo bảng PHAM_CAP_BAC của game (phẩm ≤2 Ngoại môn, ≤4 Nội môn, 5 Chân truyền; món riêng của tông ít nhất Nội môn). Mod vẫn chỉ gợi ý mua / tự xếp theo sức tính thật; món mẫu được xét trước và có dấu 📘.' + (M.boTong ? ' Đã bỏ ' + M.boTong + ' món chỉ có ở bảo khố tông khác.' : '')));
    box.append(el('div', S.sub, M.tc ? '🧬 Chọn theo tư chất: thể chất ' + (M.tc.ten || '?') + ' · màu ô đã thông: ' + (M.tc.chinh.join(', ') || 'chủ yếu Vô sắc') + '. Mỗi món ghi hệ số: màu (0,85–1,30 như game) và cộng uy theo thể chất.' + (M.tc.pp > 1 ? ' ⚠ Thể chất này bị tà công phản phệ ×' + M.tc.pp + ', đi đường tà sẽ mất máu nhiều hơn.' : M.tc.pp < 1 ? ' Thể chất này ít bị tà công phản phệ (×' + M.tc.pp + ').' : '') : (CFG.mauTuChat === false ? '🧬 Đang tắt chọn theo tư chất: dùng mẫu chung của phái.' : '🧬 Bản build mẫu này chưa có dữ liệu ứng viên, dùng mẫu chung của phái.')));
    for (const g of [M.gd, M.gd + 1]) { const L = M.ds.filter((x) => x.gd === g); if (!L.length) continue;
      box.append(el('div', 'font-weight:600;margin-top:4px', (g === M.gd ? 'Bây giờ · ' : 'Chuẩn bị · ') + MAU_GD[g] + (g > M.gd ? ' (chưa gắn được tới khi lên cảnh giới)' : '')));
      const bo = new Map(); for (const x of L) if (/^bo:/.test(x.vai)) { const t = x.vai.slice(3); if (!bo.has(t)) bo.set(t, []); bo.get(t).push(x.id); }
      for (const [t, ids] of bo) { const n = ids.filter((i) => gan.has(i) || tui(i)).length; box.append(el('div', S.sub, '• Bộ ' + t + ': có ' + n + '/' + ids.length + ' món' + (n === ids.length ? ' ✓' : ''))); }
      for (const x of L) { const it = ct.items.get(x.id); if (!it) continue; const d = el('div', 'margin:2px 0 2px 6px;line-height:1.4;' + F(12.5)); let st = '', go = null;
        if (gan.has(x.id)) st = '✓ đang gắn'; else if (tui(x.id)) st = '✓ trong túi'; else { const n = safe(() => nguonMon(ctx, x.id), null); if (n) { st = '🛒 ' + nguonTxt(n); if (n.slot && n.slot !== ctx.run.viTri) go = safe(() => goBtn(ctx, n.slot), null); } else st = mauNguonWiki(ctx, x.id).txt; }
        d.append(el('span', null, (bIds.has(x.id) ? '🎯 ' : '') + MAU_VAI(x.vai) + ': ' + (it.ten || x.id) + ' (' + (PHAM[it.pham_cap] || '?') + ') — ' + st + (x.ly ? ' · ' + x.ly : ''))); if (go) { go.style.marginLeft = '6px'; d.append(go); } box.append(d); } }
    box.append(el('div', S.sub, '🎯 = đang nằm trong build mục tiêu · 🛒 = tiệm tới được trong năm · 🏯 = bảo khố tông (kiểm cấp bậc thật khi mở Tàng Kinh Các).'));
    return box; }
  const gopMon = (x) => (x.dong > 0.0005 ? x.dong : (x.gop || 0));   /* tm3-2000: % góp của 1 bước mua = bước biên (như lũy kế); bước biên ≈ 0 (món chỉ phát huy khi đủ bộ) thì lấy phần góp vào cả build */
  async function muaCombo(ctx, sv0) { const sv = sv0 || MUA.sv; if (!sv) return null; const K = C('character/kinh_mach'); const ct = ctx.content; const nv = ctx.run.nhanVat; const M0 = kmMay(ctx, { kieu: 'ky' }); if (!M0) return null;
    const co = new Set([...Object.keys(nv.tuiDo || {}).filter((id) => nv.tuiDo[id] > 0), ...(nv.kinhMach.manh || []).map((q) => q.item)]);
    const B0c = CFG.kmBuild; let B0 = B0c && B0c.seed === seedKey() && (CFG.kmChot || (B0c.cg === (nv.canhGioi || 0) && B0c.mt === M0.mt)) ? B0c : null;   /* tm3-1700 (Huy): Giữ chốt build → giữ build dù đổi cảnh giới / mục tiêu */
    const nho = [...new Set([...Object.values((CFG.kmShops && CFG.kmShops.seed === seedKey() && CFG.kmShops.ds) || {}).flatMap((x) => Object.keys(x.of)), ...keIds(ctx)])].filter((id) => safe(() => K.laManh(ct.items.get(id)), false) && !!nguonMon(ctx, id));   /* Huy: chỉ món mua được ở tiệm tới được */   /* + hàng dự đoán ở tiệm chưa mở */
    const choGan = (id) => { const it = ct.items.get(id); if (!it) return false; const x = structuredClone({ tuiDo: { [id]: 1 }, natal: nv.natal, canhGioi: nv.canhGioi, kinhMach: { manh: [] } }); const e = safe(() => K.itemPlaceError(x, it, id, -1), null); return !(e && /cảnh giới|không phải/i.test(e)); };
    let cands = [...new Set([...(sv.offers || []).filter((o) => !chanMua(o)).map((o) => o.itemId), ...nho])].filter((id) => !co.has(id) && safe(() => K.laManh(ct.items.get(id)), false) && !M0.camMa(id) && !/cảnh giới|game không cho/.test((MUA.kq.get(id) || {}).ly || '') && choGan(id));
    cands.sort((a2, b2) => (((MUA.kq.get(b2) || {}).full || 0) - ((MUA.kq.get(a2) || {}).full || 0)) || ((ct.items.get(b2)?.pham_cap || 0) - (ct.items.get(a2)?.pham_cap || 0))); { const MAUc = safe(() => mauCua(ctx), null); if (MAUc) { const mc = cands.filter((id) => MAUc.map.has(id)).slice(0, CFG.kmBamMau ? 14 : 8); cands = [...new Set([...mc, ...cands])]; } }   /* tm3: món build mẫu mua được xét trước (tối đa 8 chỗ), còn lại theo sức */ cands = cands.slice(0, 20);
    if (B0 && !CFG.kmChot && B0.mua.some((id) => !co.has(id) && !(sv.offers || []).some((o) => o.itemId === id && !chanMua(o)) && !nguonMon(ctx, id))) { B0 = null; }   /* tm3: build cũ còn món không mua được ở đâu nữa (kệ đổi năm / quá xa) → lập lại */
    const thieu = B0 ? B0.mua.filter((id) => !co.has(id) && !M0.camMa(id)) : []; const allC = [...new Set([...cands, ...thieu])];
    const nv2 = structuredClone(nv); nv2.kinhMach.daLinhNgo = [...new Set([...(nv2.kinhMach.daLinhNgo || []), ...allC])]; for (const id of allC) { nv2.tuiDo[id] = Math.max(1, nv2.tuiDo[id] || 0); if (nv2.kinhMach.mastery) delete nv2.kinhMach.mastery[id]; } nv2.kinhMach.mastery = {};   /* Huy chọn "lâu dài thuần": mọi món tính như đã đủ lực */
    const M = kmMay({ ...ctx, run: { ...ctx.run, nhanVat: nv2 } }, { kieu: 'ky' }); const sim = structuredClone(nv2); const gop = (plan) => { sim.kinhMach.manh = plan.map((q) => ({ ...q })); const km = safe(() => M.tinh(sim), null); return km ? M.diem(km) : -1e12; }; const gopT = (plan) => { sim.kinhMach.manh = plan.map((q) => ({ ...q })); const km = safe(() => M.tinh(sim), null); return km ? M.diemThat(km) : -1e12; };   /* tm4: gop = điểm chọn (có cộng bám mẫu), gopT = sức thật để hiện % */
    const nvF = structuredClone(nv); nvF.kinhMach.mastery = {}; const d0 = M.diem(M.tinh(nvF)); const den = Math.max(1, Math.abs(d0)); const d0T = M.diemThat(M.tinh(nvF)); const denT = Math.max(1, Math.abs(d0T));
    let B = B0, doi = null;
    if (allC.length && !(CFG.kmChot && B0)) { const R = await M.giai(M.cheNghich === 'tranh', () => {}, 5000); const dNew = gop(R.plan); const dB = B0 ? gop(B0.plan) : -1e12;
      if (!B0 || dNew - dB > 0.10 * Math.max(1, Math.abs(dB))) { const mua = [...new Set(R.plan.map((q) => q.item).filter((id) => allC.includes(id)))];
        if (mua.length && dNew > d0 + 0.01 * den) { B = { seed: seedKey(), cg: nv.canhGioi || 0, mt: M0.mt, plan: R.plan.map((q) => ({ ...q })), mua, t: Date.now() }; if (B0) doi = 'Đổi build: build mới mạnh hơn build cũ ~' + Math.round((dNew - dB) / Math.max(1, Math.abs(dB)) * 100) + '% (vượt ngưỡng 10%).'; CFG.kmBuild = B; saveCfg(); } } }
    if (B && B !== B0 && !B.le && B.mua.length > 1) { const dF = gop(B.plan); const bo = B.mua.filter((id) => !co.has(id) && dF - gop(B.plan.filter((q) => q.item !== id)) < 0.005 * den); if (bo.length && bo.length < B.mua.length) { const pl = B.plan.filter((q) => !bo.includes(q.item)); if (gop(pl) >= dF - 0.005 * den) { B.plan = pl; B.mua = B.mua.filter((id) => !bo.includes(id)); CFG.kmBuild = B; saveCfg(); } } }   /* tm3-1915: bỏ món build gần như không góp (< 0,5%) */
    if (!B) { const le = [...MUA.kq].filter(([i2, v2]) => v2 && v2.tot && Array.isArray(v2.cfg) && allC.includes(i2) && !co.has(i2)).sort((p2, q2) => (q2[1].full || 0) - (p2[1].full || 0))[0];   /* tm3-1845: bộ giải ghép (5 giây, xếp từ đầu) có khi không vượt được cách đang gắn dù có món lẻ +≥1% → lấy món lẻ tốt nhất làm build */
      if (le) { B = { seed: seedKey(), cg: nv.canhGioi || 0, mt: M0.mt, plan: le[1].cfg.map((q) => ({ ...q })), mua: [le[0]], t: Date.now(), le: true }; CFG.kmBuild = B; saveCfg(); } }
    const nODay = cands.filter((i2) => (sv.offers || []).some((o) => o.itemId === i2)).length, nXa = allC.length - nODay; const MAUx = safe(() => mauCua(ctx), null); const nMau = MAUx ? allC.filter((i2) => MAUx.map.has(i2)).length : 0;
    const lyKhong = 'đã xét ' + allC.length + ' món kinh mạch chưa có (' + nODay + ' ở tiệm này, ' + nXa + ' ở tiệm khác tới kịp' + (MAUx ? ', ' + nMau + ' món build mẫu' : '') + '): không món nào, kể cả khi ghép, mạnh hơn cách đang gắn từ 1% trở lên (mục tiêu ' + (MUA_MT[M0.mt] || M0.mt) + ', tính khi đủ lực)';
    if (!B) return { ds: [], tong: 0, gain: 0, ly: allC.length ? lyKhong : 'không có món kinh mạch nào mua được để ghép (chưa có, không bị chặn điều kiện, gắn được ở cảnh giới này)', mt: MUA_MT[M0.mt] || M0.mt };
    const gia = new Map((sv.offers || []).filter((o) => !chanMua(o)).map((o) => [o.itemId, o.unitPrice || 0])); const dB = gop(B.plan);
    const giaMon = (id) => gia.has(id) ? gia.get(id) : ((ngMon(id) || {}).gia ?? 1e9); const NG = new Map(); const ngMon = (id) => { if (!NG.has(id)) NG.set(id, nguonMon(ctx, id)); return NG.get(id); }; const noiMon = (id) => gia.has(id) ? null : nguonTxt(ngMon(id));
    /* tm3 (Huy hỏi "sao chùy lại mua ①"): thứ tự mua theo LỢI ÍCH BIÊN từng bước, không theo "bỏ riêng món khỏi build đủ bộ" (cách cũ đẩy món chỉ phát huy khi đủ bộ lên đầu).
       Bước k: trạng thái = cách gắn của build chỉ giữ đồ đã có + các món đã chọn mua; trạng thái tốt nhất = max(đó, cách đang gắn). Mỗi bước chọn món tăng nhiều nhất trên mỗi CH; món ở cửa hàng khác xét sau cùng. */
    const MAUb = safe(() => mauCua(ctx), null); const coB = B.mua.filter((id) => co.has(id)); const conB = B.mua.filter((id) => !co.has(id)); const daCo = new Set(co);
    const trang = (them) => Math.max(d0, gop(B.plan.filter((q) => daCo.has(q.item) || them.has(q.item))));
    const csTr = (them) => { const pl = B.plan.filter((q) => daCo.has(q.item) || them.has(q.item)); sim.kinhMach.manh = pl.map((q) => ({ ...q })); return M.cs(safe(() => M.tinh(sim), null) || {}); };
    const chon = new Set(); let cur = trang(chon); const trangT = (them) => Math.max(d0T, gopT(B.plan.filter((q) => daCo.has(q.item) || them.has(q.item)))); let curT = trangT(chon); let csCur = M.cs(M.tinh(nvF) || {}); const buoc = []; let t0 = performance.now();
    const gfMon = new Map(conB.map((id) => [id, dB - gop(B.plan.filter((q) => q.item !== id))]));   /* tm3-1915: phần mỗi món góp vào cả build (bỏ nó ra thì mất bao nhiêu) */
    while (chon.size < conB.length) { let best = null;
      for (const id of conB) { if (chon.has(id)) continue; if (performance.now() - t0 > 30) { await new Promise((ok) => setTimeout(ok, 0)); t0 = performance.now(); }
        const th = new Set([...chon, id]); const v = trang(th); const g = giaMon(id); const diemB = (v - cur) / Math.max(1, g);
        const gf = (gfMon.get(id) || 0) / Math.max(1, g); const hon = (a, b) => (a.diemB > 1e-6) !== (b.diemB > 1e-6) ? a.diemB > 1e-6 : a.diemB > 1e-6 ? a.diemB > b.diemB : a.gf > b.gf; const ung = { id, v, diemB, gf }; if (!best || hon(ung, best)) best = ung; }   /* lẻ chưa món nào tăng → lấy món góp nhiều nhất vào cả build trên giá */
      chon.add(best.id); const cs2 = csTr(chon); const doi = Object.keys(cs2).map((k2) => [k2, (cs2[k2] || 0) - (csCur[k2] || 0)]).filter(([, d]) => Math.abs(d) >= 0.05).sort((a2, b2) => Math.abs(b2[1]) / (Math.abs(csCur[b2[0]]) + 1) - Math.abs(a2[1]) / (Math.abs(csCur[a2[0]]) + 1)).slice(0, 3).map(([k2, d]) => k2.toLowerCase() + ' ' + (d >= 0 ? '+' : '') + num(d, 1) + (M.DV[k2] || ''));
      const g0 = giaMon(best.id); const vT = trangT(chon); buoc.push({ gop: (gfMon.get(best.id) || 0) / den, thua: (gfMon.get(best.id) || 0) < 0.005 * den, id: best.id, ten: itemName(ctx, best.id) + (MAUb && MAUb.map.has(best.id) ? ' 📘' : ''), dong: (vT - curT) / denT, luyKe: (vT - d0T) / denT, mau: !!(MAUb && MAUb.map.has(best.id)), cs: doi, oDay: gia.has(best.id), noi: noiMon(best.id), slot: gia.has(best.id) ? null : (ngMon(best.id) || {}).slot || null, gia: g0 < 1e9 ? g0 : 0, co: false }); cur = best.v; curT = vT; csCur = cs2; }
    const ds = [...coB.map((id) => ({ id, ten: itemName(ctx, id) + (MAUb && MAUb.map.has(id) ? ' 📘' : ''), co: true, dong: 0, luyKe: 0, cs: [], oDay: gia.has(id), gia: gia.get(id) || 0 })), ...buoc];
    const vi = Number(sv.wallet) || 0; let cong = 0; const ng = Number(CFG.kmNguongMua) || 0;
    for (const x of ds) { if (x.co) continue; x.khongDang = ng > 0 && x.gia > 0 && (gopMon(x) * 100) / x.gia * 100 < ng;   /* tm3-1945: theo phần góp vào cả build, không chỉ bước biên */ if (x.oDay) { cong += x.gia; x.du = cong <= vi; } }
    { const st = (AUTO.stM || {}).tong; MUA.chNam = st && st.nam >= 0.2 && st.ch > 0 ? st.ch / st.nam : null; }
    return { ds, tong: cong, vi, dv: sv.currency === 'cong_hien' ? 'CH' : 'linh thạch', gain: (gopT(B.plan) - d0T) / denT, bamMau: !!M.bamMau, moi100: cong > 0 ? ds.filter((x) => !x.co && x.oDay).reduce((t, x) => t + gopMon(x), 0) * 100 / cong * 100 : null,   /* tm3-1945: chỉ phần của món ở tiệm này */ tongAll: ds.filter((x) => !x.co).reduce((t, x) => t + (x.gia || 0), 0),   /* tm3-1930: trước thiếu ×100 (lệch 100 lần) */ mt: MUA_MT[M0.mt] || M0.mt, doi, xong: ds.filter((x) => x.co).length };
  }
  async function muaChay() { if (MUA.dang) return; MUA.dang = true;
    try { while (MUA.q.length) { const ctx = ctxNow(); if (!ctx) break; const k = muaKhoa(ctx); if (k !== MUA.k) { MUA.k = k; MUA.kq.clear(); }
        const id = MUA.q.shift(); if (MUA.kq.has(id)) continue; let x = null; try { x = await muaThu(ctx, id); MUA.loi = ''; } catch (e1) { MUA.loi = String((e1 && e1.message) || e1).slice(0, 120); x = { tot: false, ly: 'lỗi khi tính: ' + MUA.loi }; } MUA.kq.set(id, x || { tot: false, ly: 'bộ tính kinh mạch không chạy được (game thiếu hàm kinh mạch)' });
        safe(vdQuet); await new Promise((ok) => setTimeout(ok, 30)); }
      { const ctx = ctxNow(); const kc = comboKhoa(); if (ctx && MUA.sv && (!MUA.combo || MUA.combo.key !== kc)) { MUA.comboDang = true; safe(vdQuet); let cb = null; try { cb = await muaCombo(ctx); } catch (e2) { cb = { ds: [], ly: 'lỗi: ' + String((e2 && e2.message) || e2).slice(0, 100) }; } MUA.combo = { ...(cb || { ds: [] }), key: kc, seed: seedKey(), cg: (ctx.run.nhanVat.canhGioi || 0) }; MUA.comboDang = false; safe(vdQuet); } }
    } catch (e) { note(e); } finally { MUA.dang = false; MUA.comboDang = false; } }
  function muaQuet() { if (CFG.vienMua === false) return;
    const TRm = manTrade().filter((m) => m.kieu === 'mua'); if (TRm.length) return muaQuetTrade(TRm);
    const nut = [...document.querySelectorAll('button,[role="tab"],a,div,span')].filter((e) => e.childElementCount === 0 && /^(đổi|mua)$/i.test((e.textContent || '').trim()) && !e.closest('.htt-root,.htt-win,[data-htt-skip]') && !(WIN.el && WIN.el.contains(e)));
    if (!nut.length) return; const ctx = ctxNow(); if (!ctx) return; const ct = ctx.content; const K = C('character/kinh_mach'); if (!K.laManh) return;
    if (MUA.ct !== ct) { MUA.ct = ct; MUA.ten = new Map(); for (const it of ct.items.values()) if (it && it.ten) MUA.ten.set(norm(it.ten), it.id); }
    const k = muaKhoa(ctx); if (k !== MUA.k) { MUA.k = k; MUA.kq.clear(); MUA.base = null; MUA.q = []; }
    const roots = new Set(); for (const b of nut) { let r0 = b; for (let i = 0; i < 10 && r0.parentElement && r0.parentElement !== document.body; i++) { r0 = r0.parentElement; if (r0.querySelectorAll('img,[style*="background-image"]').length >= 3) break; } if (r0 !== document.body) roots.add(r0); }
    const nv = ctx.run.nhanVat; const co = new Set([...Object.keys(nv.tuiDo || {}).filter((id) => nv.tuiDo[id] > 0), ...(nv.kinhMach.manh || []).map((p) => p.item)]);
    const TT2 = { o: 0, nhan: 0, mon: 0, xong: 0, tot: 0, mo: 0 };
    for (const root of roots) for (const x0 of oTrongRoot(root, MUA.ten, ct)) { TT2.o++; if (!x0.ids.length) continue; TT2.nhan++; const cand = x0.ids.filter((i) => !co.has(i) && safe(() => K.laManh(ct.items.get(i)), false)); if (cand.length > 1) TT2.mo++; if (cand.length !== 1) continue; const id = cand[0]; TT2.mon++;
      const kq = MUA.kq.get(id); if (!kq) { if (!MUA.q.includes(id)) MUA.q.push(id); continue; } TT2.xong++; if (!kq.tot) continue; TT2.tot++;
      const o = x0.o; if (!o || o.getAttribute('data-htt-mua')) continue;
      let gia = null; for (let x = o, i = 0; x && i < 4; x = x.parentElement, i++) { const m = /([\d.,]+)\s*(CH|linh thạch|LT)\b/i.exec(x.textContent || ''); if (m) { gia = { n: Number(m[1].replace(/[.,]/g, '')), dv: /CH/i.test(m[2]) ? 'CH' : 'LT' }; break; } if ((x.textContent || '').length > 60) break; }
      const coN = gia ? (gia.dv === 'CH' ? Number(nv.congHien) || 0 : Number(nv.linhThach) || 0) : null;
      o.setAttribute('data-htt-mua', '⬆' + Math.round(kq.gain * 100) + '%'); if (safe(() => getComputedStyle(o).position, 'static') === 'static') o.setAttribute('data-htt-don-rel', '1');
      if (!o.getAttribute('title') || o.getAttribute('data-htt-don-tip')) { o.setAttribute('title', '⬆ Đáng lấy: mạnh hơn ~' + Math.round(kq.gain * 100) + '% (mục tiêu ' + kq.mt + ')' + (kq.ds.length ? ' · ' + kq.ds.join(', ') : '') + (kq.thay.length ? '\nThay ra: ' + kq.thay.join(', ') : '\nGắn thêm, không phải tháo món nào') + (kq.moi ? '\n(Món mới gắn chỉ 50% lực, đeo lâu mới đủ; số trên đã tính vậy)' : '') + (gia ? '\nGiá ' + num(gia.n) + ' ' + gia.dv + ' · đang có ' + num(coN) + (coN < gia.n ? ' (thiếu ' + num(gia.n - coN) + ')' : ' (đủ)') : '')); o.setAttribute('data-htt-don-tip', '1'); } }
    MUA.tt = { ...TT2, man: roots.size, luc: Date.now() }; if (MUA.q.length && !MUA.dang) setTimeout(() => safe(muaChay), 300); }
  /* tm3 (Huy dùng cả PC lẫn điện thoại): điện thoại không có rê chuột → ngoài title, lời mod hiện ngay trong khung chi tiết của game khi CHẠM chọn 1 ô,
     và một dòng trạng thái ở đầu danh sách (đang tính bao nhiêu món, bao nhiêu món đáng lấy). */
  function muaMoTa(kq, of, sv, nv) { if (!kq) return { t: '🧭 Mod đang tính món này… (món phẩm cao được tính trước)', c: '#7a6a4a' };
    if (!kq.tot) return { t: '🧭 Mod không gợi ý: ' + kq.ly, c: '#7a6a4a' };
    const dv = of && of.currency === 'cong_hien' ? 'CH' : 'LT'; const gia = of ? of.unitPrice : null; const coN = of ? (sv && sv.wallet !== undefined ? sv.wallet : (dv === 'CH' ? nv.congHien : nv.linhThach)) : null;
    return { c: '#1e8e3e', t: '⬆ Đáng lấy: khi đủ lực mạnh hơn ~' + Math.round(kq.full * 100) + '%' + (kq.moi ? ' (mới gắn chỉ 50% lực, lúc đầu ' + (kq.gain >= 0 ? '+' : '') + Math.round(kq.gain * 100) + '%)' : '') + ' (mục tiêu ' + kq.mt + ')' + (kq.ds.length ? ' · ' + kq.ds.join(', ') : '') + (kq.thay.length ? '\nThay ra: ' + kq.thay.join(', ') : '\nGắn thêm, không phải tháo món nào') + (kq.nghich ? '\n⚠ Cách gắn này gây thêm nghịch kinh mạch' : '') + (gia !== null ? '\nGiá ' + num(gia) + ' ' + dv + ' · đang có ' + num(coN) + (coN < gia ? ' (thiếu ' + num(gia - coN) + ')' : ' (đủ)') : '') };
  }
  /* số thứ tự mua của build: chỉ đếm món CHƯA có (theo túi + kinh mạch lúc này), không theo vị trí trong danh sách build */
  function muaSoBuoc(CB, co0) { const m = new Map(); let n = 0; CB.ds.forEach((x, i) => { if (m.has(x.id)) return; const da = co0(x.id); m.set(x.id, { i, so: da ? -1 : n }); if (!da) n++; }); m.con = n; return m; }
  function muaQuetTrade(TRm) { const ctx = ctxNow(); if (!ctx) return; const ct = ctx.content; const K = C('character/kinh_mach'); const nv = ctx.run.nhanVat;
    const co0 = (id2) => (nv.tuiDo || {})[id2] > 0 || (nv.kinhMach.manh || []).some((p) => p.item === id2);
    const sv = safe(() => G().shopView(), null); const offers = new Map(((sv && sv.offers) || []).map((x) => [x.itemId, x])); const ok = offers.size ? new Set(offers.keys()) : null; MUA.sv = sv;
    safe(() => shopNho(sv));
    safe(() => { if (!sv || sv.currency !== 'linh_thach' || !Array.isArray(sv.offers)) return; const T0 = CFG.kmGiaThay = CFG.kmGiaThay || {}; let doi = false; for (const o of sv.offers) if (o && o.itemId && o.unitPrice > 0 && !(T0[o.itemId] && T0[o.itemId].seed === seedKey() && T0[o.itemId].gia === o.unitPrice)) { T0[o.itemId] = { seed: seedKey(), gia: o.unitPrice }; doi = true; } if (doi) { const ks = Object.keys(T0); if (ks.length > 600) for (const k2 of ks.slice(0, ks.length - 600)) delete T0[k2]; saveCfg(); KE.k = ''; } });
    safe(() => { const a = ctx.run.active; if (!a || !sv || sv.currency !== 'linh_thach' || !Array.isArray(sv.offers)) return; const x = (keDuDoan(ctx) || []).find((d) => d.shop === a.id && d.slot === (a.slot || ctx.run.viTri)); if (!x) return;   /* tm3-1915: học hệ số giá thật / giá gốc của tiệm này */
      const R = []; for (const m of x.mon) { const o = sv.offers.find((y) => y.itemId === m.id); if (o && o.unitPrice > 0 && m.goc > 0) R.push(o.unitPrice / m.goc); } if (R.length < 2) return; R.sort((p2, q2) => p2 - q2); const med = Math.round(R[Math.floor(R.length / 2)] * 1000) / 1000;
      const HS = CFG.kmGiaHs = CFG.kmGiaHs || {}; if (HS[a.id] === med) return; HS[a.id] = med; const v = Object.keys(HS).filter((k2) => k2 !== '_').map((k2) => HS[k2]); HS._ = Math.round(v.reduce((t, y) => t + y, 0) / v.length * 1000) / 1000; saveCfg(); KE.k = ''; });
    const k = muaKhoa(ctx); if (k !== MUA.k) { MUA.k = k; MUA.kq.clear(); MUA.base = null; MUA.q = []; }
    const CBdung = MUA.combo && MUA.combo.key === comboKhoa() ? MUA.combo : null;
    /* tm3 (Huy: mua xong thì nhãn sai): mua 1 món → túi đổi, danh sách cửa hàng đổi → build cũ hết khóa và đang tính lại. Trong lúc đó vẫn dùng tạm build cũ (cùng kiếp, cùng cảnh giới),
       món vừa mua coi là đã có (✓), các bước còn lại đánh số lại ①②… theo món CHƯA có, để nhãn không nhảy sang gợi ý lẻ hay lệch số. */
    const CBtam = !CBdung && MUA.combo && MUA.combo.ds && MUA.combo.ds.length && MUA.combo.seed === seedKey() && (CFG.kmChot || MUA.combo.cg === (nv.canhGioi || 0)) ? MUA.combo : null; const CB = CBdung || CBtam;
    const soB = CB ? muaSoBuoc(CB, co0) : new Map(); const hang = new Map([...soB].filter(([, v]) => v.so >= 0).map(([id2, v]) => [id2, v.i]));
    const co = new Set([...Object.keys(nv.tuiDo || {}).filter((id) => nv.tuiDo[id] > 0), ...(nv.kinhMach.manh || []).map((p) => p.item)]);
    const TT2 = { o: 0, nhan: 0, mon: 0, xong: 0, tot: 0, mo: 0, chan: 0, cach: 'ui-trade' };
    const tip = (o, t) => { if (o.getAttribute('data-htt-mua') || (o.getAttribute('title') && !o.getAttribute('data-htt-don-tip'))) return; o.setAttribute('title', t); o.setAttribute('data-htt-don-tip', '1'); };
    MUA.bo = []; const moTa = new Map();
    for (const m of TRm) for (const o of m.tiles) { TT2.o++; const id = tileId(o, ok); o.setAttribute('data-htt-id', id || '?'); if (!id) { tip(o, '🧭 Mod không nhận ra món ở ô này.'); continue; } TT2.nhan++;
      if (!K.laManh || !safe(() => K.laManh(ct.items.get(id)), false)) { moTa.set(id, { t: '🧭 Không phải món gắn kinh mạch: mod không so.', c: '#7a6a4a' }); continue; }
      if (co.has(id)) { const trongB = CB && soB.has(id); const x = { t: trongB ? '✓ Đã có món này, nó thuộc build mục tiêu (không cần mua thêm).' : '🧭 Mod không gợi ý: đã có món này (trong túi hoặc đang gắn).', c: trongB ? '#1e8e3e' : '#7a6a4a' }; moTa.set(id, x); if (trongB) danVien(o, 'data-htt-combo', '✓', x.t); else tip(o, x.t); continue; }
      { const of0 = offers.get(id); if (chanMua(of0)) { TT2.chan++; const x = { t: '🧭 Mod bỏ qua, chưa đủ điều kiện mua: ' + of0.lockedReason, c: '#7a6a4a' }; moTa.set(id, x); tip(o, x.t); continue; } }
      TT2.mon++;
      const kq = MUA.kq.get(id); if (!kq && !MUA.q.includes(id)) MUA.q.push(id); if (kq) TT2.xong++; if (kq && kq.tot) TT2.totAll = (TT2.totAll || 0) + 1;
      const x = muaMoTa(kq, offers.get(id), sv, nv); const coBuild = !!(CB && CB.ds.length);
      if (hang.has(id)) { const n0 = hang.get(id); const h = CB.ds[n0]; x.t = '🎯 Mua bước ' + SO_TRON[soB.get(id).so] + ' (' + (soB.get(id).so + 1) + '/' + soB.con + ' món còn thiếu) của build mục tiêu' + (CBtam ? ' (đang tính lại sau khi mua, số liệu tạm)' : '') + ': mua tới bước này thì ' + (h.dong >= 0 ? '+' : '') + Math.round(h.dong * 1000) / 10 + '% (lũy kế ' + (h.luyKe >= 0 ? '+' : '') + Math.round(h.luyKe * 1000) / 10 + '% so với đang gắn, khi đủ lực)' + (h.cs && h.cs.length ? ' · ' + h.cs.join(', ') : '') + (h.dong <= 0.001 ? '\nMua riêng bước này chưa thấy lợi: nó chỉ phát huy khi gắn cùng các món ở bước sau (cùng hệ / chỗ xếp).' : '') + (h.du === false ? '\nChưa đủ tiền.' : '') + '\n' + x.t; x.c = '#1e8e3e'; o.setAttribute('data-htt-combo', 'Mua' + SO_TRON[soB.get(id).so]); if (safe(() => getComputedStyle(o).position, 'static') === 'static') o.setAttribute('data-htt-don-rel', '1'); }
      else if (coBuild && kq && kq.tot) { x.t = '🧭 Lẻ thì mạnh hơn ~' + Math.round((kq.full || 0) * 100) + '%, nhưng KHÔNG nằm trong build mục tiêu (về sau sẽ bị thay ra) nên mod không gợi ý mua.'; x.c = '#7a6a4a'; }
      moTa.set(id, x);
      if (!kq) { tip(o, x.t); continue; }
      if (coBuild && !hang.has(id)) { tip(o, x.t); continue; }   /* có build: chỉ viền món thuộc build */
      if (!kq.tot) { tip(o, x.t); MUA.bo.push({ id, ten: itemName(ctx, id), pc: ct.items.get(id)?.pham_cap || 0, ly: kq.ly }); continue; } TT2.tot++; if (o.getAttribute('data-htt-mua')) continue;
      danVien(o, 'data-htt-mua', '⬆' + Math.round(kq.full * 100) + '%', x.t); }
    const MAUs = safe(() => mauCua(ctx), null); MUA.q.sort((a2, b2) => ((MAUs && MAUs.map.has(b2) ? 1 : 0) - (MAUs && MAUs.map.has(a2) ? 1 : 0)) || (ct.items.get(b2)?.pham_cap || 0) - (ct.items.get(a2)?.pham_cap || 0));   /* phẩm cao tính trước; tm3: món build mẫu trước nữa */
    let mauN = 0; if (MAUs) for (const [id2, x2] of moTa) { const t2 = mauNhan(MAUs, id2); if (!t2) continue; if (!co.has(id2)) mauN++; if (x2.t.indexOf('📘') < 0) x2.t += '\n' + t2 + (co.has(id2) ? '' : '. Có dấu 📘 nhưng mod vẫn chỉ gợi ý mua khi tính ra mạnh hơn thật.'); }
    MUA.tt = { ...TT2, man: TRm.length, luc: Date.now() }; if ((MUA.q.length || (!CB && TT2.mon)) && !MUA.dang) setTimeout(() => safe(muaChay), 300);
    for (const m of TRm) {
      /* dòng trạng thái ở đầu danh sách */
      const loc = m.d.querySelector('.ui-trade-filters'); if (loc) { let chip = m.d.querySelector('[data-htt-chip]'); if (!chip) { chip = el('div', 'flex:1 1 100%;width:100%;font-size:12px;line-height:1.35;color:#1e5e2e;padding:2px 2px 0;white-space:pre-line;overflow-wrap:anywhere'); chip.setAttribute('data-htt-chip', '1'); loc.append(chip); }
        const tChip = '🧭 Hộ đạo ' + BAN_TM + ': ' + (TT2.mon ? 'đã tính ' + TT2.xong + '/' + TT2.mon + ' món kinh mạch mua được · ' + (CB && CB.ds && CB.ds.length ? (TT2.totAll || 0) + ' món mạnh hơn nếu mua lẻ (có build nên chỉ viền món thuộc build)' : TT2.tot + ' món đáng lấy (viền xanh)') + (TT2.chan ? ' · loại ' + TT2.chan + ' món chưa đủ điều kiện mua' : '') + (MUA.dang || MUA.q.length ? ' · đang tính…' : '') : (TT2.nhan ? 'không có món kinh mạch nào mua được mà bạn chưa có' + (TT2.chan ? ' (loại ' + TT2.chan + ' món chưa đủ điều kiện mua)' : '') : 'chưa đọc được ô nào')) + (mauN ? ' · 📘 ' + mauN + ' món của build mẫu ' + MAUs.ten : '') + '. Chạm 1 ô để xem lý do.'  + (MUA.loi ? ' Lỗi: ' + MUA.loi : '')
          + (MUA.comboDang && !CB ? '\n🎯 Đang tính build mục tiêu (tối đa ~5 giây)…' : CB ? (CB.ds.length ? '\n' + CB.ds.map((x) => { const cx = soB.get(x.id) || { so: -1 }; return [x, cx.so < 0, cx.so]; }).map(([x, daCo, so]) => '\u0001' + (daCo ? '✓ ' + x.ten : 'Mua' + SO_TRON[so] + ' ' + x.ten + ' · ' + (x.luyKe >= 0 ? '+' : '') + (Math.round(x.luyKe * 1000) / 10 + '').replace('.', ',') + '%' + (Math.abs(x.dong || 0) < 0.0005 && so < soB.con - 1 ? ' (cần món sau)' : '') + ' · ' + (x.oDay ? 'tiệm này ' + num(x.gia) + (x.du === false ? ' (thiếu tiền)' : '') : ((x.noi || 'tiệm khác').split(' · ')[0]) + (x.gia ? (/dự đoán/.test(x.noi || '') ? ' ~' : ' ') + num(x.gia) : '')) + (x.khongDang ? ' · ⚠ dưới ngưỡng' : '') + (x.thua ? ' · ⚠ gần như không góp' : ''))).join('\n') + (CB.tong && CB.vi < CB.tong ? '\nTiệm này cần ' + num(CB.tong) + ', thiếu ' + num(CB.tong - CB.vi) + ' ' + CB.dv + (MUA.chNam ? ' (~' + num((CB.tong - CB.vi) / MUA.chNam, 1) + ' năm tông vụ)' : '') : '') + (CFG.kmChot && soB.con > 0 && CB.ds.filter((x) => !x.co && !co0(x.id)).every((x) => !x.oDay && /không còn tiệm/.test(x.noi || '')) ? '\n⚠ Món còn thiếu hết nguồn năm nay → Lập lại build (mục Kinh mạch)' : '') + (CB.doi ? '\n🔄 ' + CB.doi : '') : '\n🎯 Build: ' + (CB.ly || 'không mạnh hơn cách đang gắn') + '.') : '');
        /* tm3 (rà soát UI, điện thoại): dòng đầu luôn hiện; lộ trình build + chú giải gập lại, chạm để mở (nhớ trạng thái) */
        if (!chip.querySelector('[data-p]')) { chip.textContent = ''; const p1 = el('div'); p1.setAttribute('data-p', '1'); const dt = document.createElement('details'); dt.open = false;   /* tm3-2215: mỗi lần mở tiệm đều gập */ dt.addEventListener('toggle', () => { MUA.chipMo = dt.open; }); const sm = document.createElement('summary'); sm.style.cssText = 'cursor:pointer;font-weight:600;padding:2px 0'; const bd = el('div', 'white-space:pre-line;padding:2px 0 2px 6px'); dt.append(sm, bd); chip.append(p1, dt); }
        { const i0 = tChip.indexOf('\n'); const l1Dai = i0 < 0 ? tChip : tChip.slice(0, i0); const con = [(MUA.loi ? '⚠ Lỗi tính: ' + MUA.loi : ''), (mauN ? '📘 ' + mauN + ' món build mẫu ' + MAUs.ten : ''), (i0 < 0 ? '' : tChip.slice(i0 + 1))].filter(Boolean).join('\n');   /* tm3-2215 (Huy: loãng, che lưới món): bỏ dòng lặp + chú giải (chú giải ở mục Kinh mạch của mod) */   /* tm3-2115 (Huy: rối mắt): dòng đầu gọn, chi tiết vào phần gập; lỗi xếp kinh mạch chỉ ở mục Kinh mạch */
          const nDang = CB && CB.ds && CB.ds.length ? (TT2.totAll || 0) : TT2.tot; const l1 = '🧭 ' + BAN_TM + ' · ' + (TT2.mon ? TT2.xong + '/' + TT2.mon + ' món đã tính' + (nDang ? ' · ' + nDang + ' món mạnh hơn' : '') : 'không có món kinh mạch mới') + (MUA.dang || MUA.q.length ? ' · đang tính…' : '') + (KM_LOI ? ' · ⚠ kinh mạch: xem mục Kinh mạch của mod' : '') + (MUA.loi ? ' · lỗi tính' : '');
          const tSum = MUA.comboDang && !CB ? '🎯 Đang tính build mục tiêu…' : CB && CB.ds.length ? '🎯 Build' + (CFG.kmChot ? ' 🔒' : '') + (CB.bamMau ? ' 📘' : '') + ' · ' + (soB.con ? 'còn ' + soB.con + ' món' : 'đủ ✓') + (CB.gain < -0.0005 ? ' · YẾU hơn ~' + (Math.round(-CB.gain * 1000) / 10 + '').replace('.', ',') + '%, nên Lập lại' : CB.gain < 0.0005 ? ' · ngang đang gắn' : ' · +' + (Math.round(CB.gain * 1000) / 10 + '').replace('.', ',') + '%') + (CB.tongAll && soB.con ? ' · ~' + num(CB.tongAll) + (CB.dv === 'CH' ? ' CH' : ' LT') : '') + (CBtam ? ' (đang tính lại)' : '') : '🎯 Build: ' + (CB ? 'không có build mạnh hơn' : 'chưa có');
          const p1 = chip.querySelector('[data-p]'), sm = chip.querySelector('summary'), bd = chip.querySelector('details > div'); if (p1.textContent !== l1) p1.textContent = l1; if (sm.textContent !== tSum) sm.textContent = tSum; if (bd.getAttribute('data-k') !== con) { bd.setAttribute('data-k', con); bd.textContent = ''; bd.style.whiteSpace = 'normal'; for (const l of con.split('\n')) { if (l.charAt(0) === '\u0001') { const [a1, b1] = l.slice(1).split('\u0002'); const r = el('div', 'padding:3px 0 3px 4px;border-top:1px solid rgba(0,0,0,.12)'); r.append(el('div', 'font-weight:600', a1)); if (b1) r.append(el('div', 'font-size:11.5px;opacity:.8;padding-left:14px', b1)); bd.append(r); } else bd.append(el('div', 'padding:2px 0;white-space:pre-line', l)); } }   /* tm3-1715 (Huy): mỗi món 1 hàng, nơi mua / giá ở dòng nhỏ bên dưới */ } }
      /* lời mod trong khung chi tiết của ô đang chọn (chạm trên điện thoại / bấm trên PC) */
      const sel = m.d.querySelector('.ui-item-tile[aria-pressed="true"]'); const info = m.d.querySelector('.ui-trade-detail-info'); const x0 = sel && info ? moTa.get(tileId(sel, ok)) : null;
      const cu = m.d.querySelector('[data-htt-ly]'); if (cu && (!x0 || cu.textContent !== x0.t || cu.parentElement !== info)) cu.remove();
      if (x0 && !(m.d.querySelector('[data-htt-ly]'))) { const x = x0; { const d = el('div', 'white-space:pre-line;margin-top:6px;padding:6px 8px;border-radius:6px;border:1px solid ' + x.c + ';color:' + x.c + ';font-size:12.5px;line-height:1.4', x.t); d.setAttribute('data-htt-ly', '1'); info.append(d); } } } }
  // dò công thức giá: __HTT_GIA() khi đang mở tiệm → hàm của module market + giá gốc / hệ số kệ / giá thật từng món
  safe(() => { window.__HTT_GIA = () => { const ctx = ctxNow(); if (!ctx) return 'chưa vào kiếp'; const Mk = C('encounter/shop/market') || {}; const sv = safe(() => G().shopView(), null); const a = ctx.run.active; const x = a ? (keDuDoan(ctx) || []).find((d) => d.shop === a.id && d.slot === (a.slot || ctx.run.viTri)) : null;
    return { ham_market: Object.keys(Mk).concat(Object.keys(Mk.__modPrivate || {}).map((k) => 'private.' + k)), tiem: a && a.id, he_so_tiem: (CFG.kmGiaHs || {})[a && a.id], mon: ((sv && sv.offers) || []).slice(0, 30).map((o) => { const it = ctx.content.items.get(o.itemId) || {}; const m = x && x.mon.find((y) => y.id === o.itemId); return { ten: it.ten, gia_goc: it.gia, pham: it.pham_cap, cg: it.canh_gioi, he_so_ke: m ? m.pf : null, that: o.unitPrice, ti_le: it.gia ? Math.round(o.unitPrice / it.gia * 100) / 100 : null }; }) }; }; });
  // dò hàng dự đoán: __HTT_KE() — đang đứng trong tiệm thì so dự đoán với kệ thật
  safe(() => { window.__HTT_KE = () => { const ctx = ctxNow(); if (!ctx) return 'chưa vào kiếp'; KE.k = ''; const ds = keDuDoan(ctx); const K = C('character/kinh_mach'); const ten = (id) => itemName(ctx, id);
    const a = ctx.run.active; const sv = safe(() => G().shopView(), null); let so = null;
    if (a && sv && sv.offers) { const x = ds.find((d) => d.shop === a.id && d.slot === (a.slot || ctx.run.viTri)); const keThat = new Set(sv.offers.map((o) => o.itemId)); const du = new Set(x ? x.mon.map((m) => m.id) : []);
      so = { tiem: a.id, tim_thay_du_doan: !!x, khop: [...du].filter((i) => keThat.has(i)).length, chi_du_doan: [...du].filter((i) => !keThat.has(i)).map(ten), chi_ke_that: [...keThat].filter((i) => !du.has(i)).map(ten), gia: x ? x.mon.filter((m) => keThat.has(m.id)).map((m) => ten(m.id) + ' ước ' + m.gia + ' / thật ' + (sv.offers.find((o) => o.itemId === m.id) || {}).unitPrice) : [] }; }
    const toi = new Set(keToi(ctx).map((x) => x.slot + '|' + x.shop)); return { bat: CFG.kmDuDoan !== false, loi: KE.loi, nam: Math.floor(ctx.run.nam || 0), han_di_nam: Math.round(keHan(ctx) * 100) / 100, so_tiem: ds.length, so_tiem_den_kip: toi.size, so_sanh_tiem_dang_dung: so,
      tiem: ds.map((d) => ({ ten: d.ten, shop: d.shop, den_kip: toi.has(d.slot + '|' + d.shop), di_nam: d.slot === ctx.run.viTri ? 0 : travelY(ctx, d.slot), so_mon: d.mon.length, kinh_mach: d.mon.filter((m) => safe(() => K.laManh(ctx.content.items.get(m.id)), false)).map((m) => ten(m.id) + ' ~' + m.gia) })) }; }; });
  // chẩn đoán: __HTT_MUA() khi đang mở tab Đổi / tiệm
  safe(() => { window.__HTT_MUA = () => { const ctx = ctxNow(); const VM = safe(vanMap, null); const nut = [...document.querySelectorAll('button,[role="tab"],a,div,span')].filter((e) => e.childElementCount === 0 && /^(đổi|mua)$/i.test((e.textContent || '').trim())).length;
    let mau = null; safe(() => { const g = [...document.querySelectorAll('*')].find((e) => e.childElementCount === 0 && /^\s*[\d.,]+\s*CH\s*$/i.test(e.textContent || '')); let c = g; for (let i = 0; i < 4 && c && c.parentElement; i++) { c = c.parentElement; if (coAnh(c)) break; } if (c) mau = { html: c.outerHTML.slice(0, 900), van: vanCua(c) }; });
    const tr = safe(() => manTrade().map((m) => ({ tab: m.kieu, o: m.tiles.length, id3: m.tiles.slice(0, 3).map((o) => tileId(o)) })), null);
    return { man_trade: tr, co_kiep: !!ctx, nut_doi_mua: nut, tt: MUA.tt, hang_doi: MUA.q.length, dang_tinh: MUA.dang, da_tinh: MUA.kq.size, tot: [...MUA.kq].filter(([, v]) => v.tot).map(([k, v]) => k + ' +' + Math.round((v.full || 0) * 1000) / 10 + '% khi đủ lực (mới gắn ' + Math.round((v.gain || 0) * 1000) / 10 + '%)'), van_mon: VAN.n, van_khoa: VM && VM.size, o_mau: mau, vienMua: CFG.vienMua !== false }; }; });
  function vdBat() { if (VD.obs || !window.MutationObserver) return;
    VD.obs = new MutationObserver(() => { if (!VD.raf) VD.raf = setTimeout(() => { VD.raf = 0; safe(vdQuet); }, 400); });
    VD.obs.observe(document.body, { childList: true, subtree: true });
    /* tm3: sau khi mua, React có thể dùng lại ô cũ cho món khác (chỉ đổi ảnh / aria-label) → không có thêm bớt node. Mỗi 0,7 giây so dấu: id món từng ô + túi + ví; đổi thì quét lại ngay. */
    setInterval(() => safe(() => { const TR = document.querySelector('.ui-trade'); if (!TR) { VD.dau = ''; return; } const ok = null;
      const ids = [...document.querySelectorAll('.ui-trade .ui-item-tile')].map((o) => (tileId(o, ok) || '?') + '~' + (o.getAttribute('aria-label') || '')).join(','); const r = runNow(); const nv = r && r.nhanVat;
      const dau = ids + '|' + (nv ? Object.keys(nv.tuiDo || {}).filter((k) => nv.tuiDo[k] > 0).sort().join(',') + '|' + nv.congHien + '|' + nv.linhThach + '|' + JSON.stringify((nv.kinhMach || {}).manh || []) : '');
      const lech = [...document.querySelectorAll('.ui-trade .ui-item-tile[data-htt-id]')].some((o) => o.getAttribute('data-htt-id') !== (tileId(o, ok) || '?'));
      if (dau !== VD.dau || lech) { VD.dau = dau; vdQuet(); } }), 700); }
  safe(() => setTimeout(vdBat, 2000));
  /* tm4-1115 (Huy): game có tối đa 3 bộ kinh mạch (core character/meridianLoadout: kinhMach.loadouts [{pieces, used}], kinhMach.activeLoadout, TT.game.switchLoadout(i)).
     Bộ đang dùng = kinhMach.manh; bản lưu của bộ đang dùng trong loadouts chỉ được game cập nhật lúc đổi bộ nên bỏ qua (cũ).
     Mỗi bộ có hướng tu riêng (CFG.kmBoHuong[i] = {muc, duong}) + build mục tiêu riêng (CFG.kmBuildBo[i]); boDongBo() nạp hướng của bộ đang dùng vào CFG.kmMuc / kmDuong / kmBuild. */
  const MT_TEN = { chien: 'Chiến đấu', bequan: 'Bế quan', dotpha: 'Đột phá' };
  const boAct = (nv) => { const v = safe(() => C('character/meridianLoadout').activeLoadout(nv), null); return Number.isInteger(v) ? v : ((nv && nv.kinhMach && nv.kinhMach.activeLoadout) || 0); };
  const boDs = (nv) => { const d = safe(() => C('character/meridianLoadout').loadoutsOf(nv), null) || (nv && nv.kinhMach && nv.kinhMach.loadouts); return Array.isArray(d) && d.length ? d : [{ pieces: [] }]; };
  const boMucMacDinh = (i) => i === 1 ? 'bequan' : 'chien';
  /* món đang nằm trong một bộ bất kỳ: Map id → [số bộ 1..3] */
  function boMon(nv) { const m = new Map(); if (!nv || !nv.kinhMach) return m; const a = boAct(nv);
    const add = (id, i) => { if (!id) return; const l = m.get(id) || []; if (!l.includes(i + 1)) l.push(i + 1); m.set(id, l); };
    for (const p of nv.kinhMach.manh || []) add(p && p.item, a);
    boDs(nv).forEach((lo, i) => { if (i === a) return; for (const p of (lo && (lo.pieces || lo.manh)) || []) add(p && p.item, i); }); return m; }
  /* món nằm trong bộ KHÁC bộ đang dùng (tự xếp bộ đang dùng không coi là món bị bỏ ra) */
  const boMonKhac = (nv) => { const a = boAct(nv) + 1; const s2 = new Set(); for (const [id, l] of boMon(nv)) if (l.some((x) => x !== a)) s2.add(id); return s2; };
  const boHuong = (i) => { const H = Array.isArray(CFG.kmBoHuong) ? CFG.kmBoHuong : []; const h = H[i] || {}; return { muc: MT_TEN[h.muc] ? h.muc : boMucMacDinh(i), duong: h.duong || null }; };
  function boDongBo() { if (CFG.kmBoRieng === false) return; const r = runNow(); if (!r || !r.nhanVat || !r.nhanVat.kinhMach) return; const a = boAct(r.nhanVat); const sk = seedKey();
    if (!Array.isArray(CFG.kmBoHuong)) { CFG.kmBoHuong = [0, 1, 2].map((i) => ({ muc: boMucMacDinh(i), duong: CFG.kmDuong || null })); CFG.kmBoHuong[a] = { muc: MT_TEN[CFG.kmMuc] ? CFG.kmMuc : boMucMacDinh(a), duong: CFG.kmDuong || null }; CFG.kmBoAct = a; }
    if (!CFG.kmBuildBo || typeof CFG.kmBuildBo !== 'object') CFG.kmBuildBo = {};
    const H = CFG.kmBoHuong; const cu = Number.isInteger(CFG.kmBoAct) ? CFG.kmBoAct : a;
    if (cu === a) { const h = boHuong(a); const muc = MT_TEN[CFG.kmMuc] ? CFG.kmMuc : h.muc; const duong = CFG.kmDuong || null;
      if (CFG.kmMuc !== muc || !H[a] || H[a].muc !== muc || (H[a].duong || null) !== duong || CFG.kmBoAct !== a) { H[a] = { muc, duong }; CFG.kmMuc = muc; CFG.kmBoAct = a; saveCfg(); } return; }
    /* vừa đổi bộ (bằng game hay nút của mod): cất hướng + build của bộ cũ, nạp của bộ mới */
    H[cu] = { muc: MT_TEN[CFG.kmMuc] ? CFG.kmMuc : boMucMacDinh(cu), duong: CFG.kmDuong || null }; CFG.kmBuildBo[cu] = CFG.kmBuild || null;
    const h = boHuong(a); H[a] = h; CFG.kmMuc = h.muc; CFG.kmDuong = h.duong; const B = CFG.kmBuildBo[a]; CFG.kmBuild = B && B.seed === sk ? B : null; CFG.kmBoAct = a; saveCfg();
    safe(() => { MUA.combo = null; MUA.k = ''; MUA.kq.clear(); }); safe(() => { KM_TD.k = ''; KM_TD.bk = ''; KM_LOAI.clear(); }); DATA_VER++; act('đổi sang bộ ' + (a + 1) + ' · ' + MT_TEN[h.muc]); }
  /* đổi hướng tu của bộ i từ giao diện mod */
  function boDatHuong(i, patch) { safe(boDongBo); if (!Array.isArray(CFG.kmBoHuong)) CFG.kmBoHuong = [0, 1, 2].map((k) => boHuong(k)); const h = Object.assign(boHuong(i), patch); CFG.kmBoHuong[i] = h;
    const r = runNow(); if (r && r.nhanVat && boAct(r.nhanVat) === i) { CFG.kmMuc = h.muc; CFG.kmDuong = h.duong; safe(() => { KM_TD.k = ''; KM_TD.bk = ''; }); } else if (CFG.kmBuildBo && 'muc' in patch) CFG.kmBuildBo[i] = null;
    saveCfg(); act('bộ ' + (i + 1) + ' → ' + MT_TEN[h.muc] + (h.duong ? ' · ' + h.duong : '')); }
  /* tm3 (Huy): TỰ KHÓA món thuộc build mục tiêu bằng khóa của game (TT.game.toggleItemLock) để không bị nộp / bán nhầm, kể cả nút "Nộp nhanh" của game.
     Chỉ khóa món đang có (túi / kinh mạch). Ghi nhớ món do mod khóa (CFG.khoaMod {seed, ids}); món rời build thì chỉ mở khóa món mod đã khóa, không đụng món Huy tự khóa.
     Huy tự mở khóa một món mod đã khóa → ghi CFG.khoaMod.bo, mod không khóa lại món đó. Tắt công tắc → mở khóa mọi món mod đã khóa. */
  const nvKhoa = () => { const r = runNow(); return new Set((r && r.nhanVat && r.nhanVat.lockedItems) || []); };
  const daoKhoa = (id) => { const t = safe(() => G().toggleItemLock, null); if (typeof t !== 'function') return false; const a = nvKhoa().has(id); safe(() => t.call(G(), id)); return nvKhoa().has(id) !== a; };
  function khoaBuild() { const r = runNow(); if (!r || !r.nhanVat) return; const nv = r.nhanVat; const sk = seedKey();
    let KM = CFG.khoaMod; if (!KM || KM.seed !== sk) { KM = CFG.khoaMod = { seed: sk, ids: [], bo: [] }; saveCfg(); } let doi = false;
    const dangKhoa = new Set(nv.lockedItems || []);
    /* Huy tự mở khóa món mod đã khóa → tôn trọng, không khóa lại */
    for (const id of [...KM.ids]) if (!dangKhoa.has(id)) { KM.ids = KM.ids.filter((x) => x !== id); if (!KM.bo.includes(id)) KM.bo.push(id); doi = true; }
    const B = CFG.kmBuild; const bat = CFG.khoaBuild !== false;
    const trong = new Set(bat && B && B.seed === sk ? [...(B.plan || []).map((q) => q.item), ...(B.mua || [])] : []);
    if (CFG.khoaBo !== false) for (const id of boMon(nv).keys()) trong.add(id);   /* tm4-1115 (Huy): khóa mọi món đang nằm trong một bộ kinh mạch bất kỳ, rời mọi bộ thì mở (chỉ món mod khóa) */
    const co = (id) => (nv.tuiDo || {})[id] > 0 || (nv.kinhMach && (nv.kinhMach.manh || []).some((q) => q.item === id));
    for (const id of [...KM.ids]) if (!trong.has(id)) { if (daoKhoa(id)) { KM.ids = KM.ids.filter((x) => x !== id); doi = true; } }   /* rời build / tắt công tắc: mở khóa món mod đã khóa */
    for (const id of trong) { if (dangKhoa.has(id) || KM.bo.includes(id) || !co(id)) continue; if (daoKhoa(id)) { KM.ids.push(id); doi = true; } else { KM.loi = 'game không nhận khóa ' + id; break; } }
    KM.bo = KM.bo.filter((id) => trong.has(id));   /* món rời build thì quên lựa chọn mở khóa của Huy */
    if (doi) saveCfg(); }
  safe(() => setInterval(() => { safe(boDongBo); safe(khoaBuild); }, 3000));
  function kmMay(ctx, opt = {}) {
    const K = C('character/kinh_mach'); const Lo = C('character/meridianLoadout'); const ct = ctx.content; const nv = ctx.run.nhanVat;
    if (!K.tinhKinhMach || !K.validPlacements) return null;
    const act0 = safe(() => Lo.activeLoadout(nv), 0) || 0; const tinh = (n0) => safe(() => K.tinhKinhMach(n0, ct), null);
    const mt = ['chien', 'bequan', 'dotpha'].includes(CFG.kmMuc) ? CFG.kmMuc : (act0 === 1 ? 'bequan' : 'chien');
    const PHAI = safe(() => [...ct.schools.values()], []) || []; const tuNhan = safe(() => { const st = fn('character/path', 'styleOf')(nv); return PHAI.find((x) => x.id === st || x.id === 'school.' + st)?.id || null; }, null);
    const duong = CFG.kmDuong && PHAI.some((x) => x.id === CFG.kmDuong) ? CFG.kmDuong : tuNhan; const phaiDuong = PHAI.find((x) => x.id === duong) || null; const tagDuong = new Set((phaiDuong && phaiDuong.loc && phaiDuong.loc.tag) || []);
    const hopDuong = (km) => tagDuong.size ? (km.manh || []).filter((m) => m && m.thong && (safe(() => ct.items.get(m.item)?.tag, []) || []).some((t) => tagDuong.has(t))).length : 0; const kieu = opt.kieu || CFG.kmKieu || 'ky';
    const cheNghich = CFG.kmNghich === false ? 'cho' : (CFG.kmNghichCD || 'can');
    const cs = (km) => { const b = km.biDong || {}; return { 'Linh lực': km.linhLuc || 0, 'Tốc độ': b.toc_do || 0, 'Khí huyết': (b.khi_huyet || 0) * 100, 'Hộ thể': (b.ho_the || 0) * 100, 'Đột phá': (b.dot_pha || 0) * 100, 'Kháng tâm ma': (b.khang_tam_ma || 0) * 100, 'Liễm tức': b.an_tuc || 0, 'Uy lực chiêu': (km.chieu || []).reduce((x, c) => x + (c.uyLuc || 0), 0) }; };
    const DV = { 'Khí huyết': '%', 'Hộ thể': '%', 'Đột phá': '%', 'Kháng tâm ma': '%' };
    const KHOA_MT = mt === 'dotpha' ? ['Đột phá', 'Kháng tâm ma', 'Linh lực'] : mt === 'bequan' ? ['Tốc độ', 'Linh lực', 'Uy lực chiêu'] : ['Uy lực chiêu', 'Linh lực', 'Tốc độ', 'Khí huyết', 'Hộ thể'];
    const chenh = (a2, b2) => { const A1 = cs(a2 || {}), B1 = cs(b2 || {}); let k0 = null, r0 = 0; for (const k of Object.keys(B1).filter((x) => KHOA_MT.includes(x))) { const r = (B1[k] - (A1[k] || 0)) / (Math.abs(B1[k]) + 1); if (r > r0) { r0 = r; k0 = k; } } return k0 ? k0.toLowerCase() + ' ' + num(B1[k0] - (A1[k0] || 0), 1) + (DV[k0] || '') + ' (~' + Math.round(r0 * 100) + '%)' : 'nhiều sức'; };
    const oKin = (km) => (km.manh || []).reduce((x, m) => x + (m && m.thong && Array.isArray(m.o) ? m.o.length : 0), 0);
    const diem = (km) => { if (!km) return -1e9; const b = km.biDong || {}; const uy = (km.chieu || []).reduce((x, c) => x + (c.uyLuc || 0), 0); const lap = oKin(km) * (mt === 'bequan' ? 2 : 3);
      const chienD = (km.linhLuc || 0) + (b.toc_do || 0) * 5 + uy / 10 + (b.khi_huyet || 0) * 60 + (b.ho_the || 0) * 60 - (km.diemNghich || 0) + lap;
      if (mt === 'dotpha') return (b.dot_pha || 0) * 3000 + (b.khang_tam_ma || 0) * 400 + (b.tho || 0) * 200 + (km.linhLuc || 0) * 0.05 - (km.diemNghich || 0) * 5 + lap;
      if (mt === 'bequan') return (b.toc_do || 0) * 100000 + chienD;
      return chienD * (1 + 0.04 * hopDuong(km)); };
    /* tm4 (Huy: bám sát build mẫu, mặc định tắt): bật thì mỗi món build mẫu đang gắn được cộng kmBamMauHs (mặc định 15%) vào điểm để CHỌN build / tự xếp. Số % hiện cho người chơi vẫn là sức thật (diemThat). */
    const diemThat = diem; const MAUk = CFG.kmBamMau && CFG.kmMau !== false && !opt.that ? safe(() => mauCua(ctx), null) : null; const hsMau = Math.min(1, Number(CFG.kmBamMauHs) || 0.15);
    const soMau = (km) => MAUk ? new Set((km && km.manh || []).map((m) => m && m.item).filter((id) => id && MAUk.map.has(id))).size : 0;
    const diemB = MAUk ? (km) => { const d = diemThat(km); return km ? d + Math.abs(d) * hsMau * soMau(km) : d; } : diemThat;
    const choMaNay = CFG.choMa || tongLaMa(ctx); const camMa = (id) => !choMaNay && laDoMa(ct, id);   /* ở tông ma đạo thì được dùng */
    const giai = (tranhX, baoTien, ms) => new Promise((xongP) => { const han = performance.now() + (ms || 2000);
      const boNghich = new Set();
      const sim = structuredClone(nv); const daDat = sim.kinhMach.manh.map((p) => p.item);
      for (const id of daDat) sim.tuiDo[id] = Math.max(1, sim.tuiDo[id] || 0);   // mảnh đang gắn coi như về túi
      sim.kinhMach.manh = [];
      // tm3: game cho món mới gắn 50% lực; Huy chọn tính như đủ lực (biến moi chỉ để báo món cần lĩnh ngộ)
      const daNgo = new Set(sim.kinhMach.daLinhNgo || []); sim.kinhMach.mastery = {};   /* tm3 (Huy chọn): tính mọi món như đã đủ lực ("lâu dài thuần"), thống nhất với gợi ý mua và build; game vẫn cần thời gian lĩnh ngộ */
      const moi = new Set(); for (const id of Object.keys(sim.tuiDo)) if (!daNgo.has(id) && safe(() => K.laManh(ct.items.get(id)) && K.namLinhNgo(ct.items.get(id)) > 0, false)) { moi.add(id); }
      const ung = [...new Set([...Object.keys(sim.tuiDo).filter((id) => (sim.tuiDo[id] || 0) > 0 && safe(() => K.laManh(ct.items.get(id)), false)), ...daDat])]
        .filter((id) => id !== nv.natal?.item && !camMa(id))   /* tm3 (Huy): không gắn đồ ma đạo */
        .sort((x, y) => { const X = ct.items.get(x), Y = ct.items.get(y); return ((Y.loai === 'cong_phap') - (X.loai === 'cong_phap')) || ((Y.pham_cap || 0) - (X.pham_cap || 0)); });
      let best = diemB(tinh(sim)); const ROT = [0, 1, 2, 3]; let i = 0, vong = 0; const conLai = new Set(ung);
      const tryPiece = (id) => { let top = null; for (const p of safe(() => K.validPlacements(sim, ct, id, ROT), []) || []) { sim.kinhMach.manh.push(p); const km = tinh(sim); sim.kinhMach.manh.pop();
        const m0 = km && km.manh[km.manh.length - 1]; if (!(m0 && m0.thong)) continue;   // như game: mảnh mới phải thông
        if (tranhX && (km.diemNghich || 0) > 0) { boNghich.add(id); continue; }
        const s0 = diemB(km); if (!top || s0 > top.s) top = { p, s: s0 }; } return top; };
      const xong = () => { const sau = tinh(sim); const plan = sim.kinhMach.manh.map((p) => ({ ...p })); for (const p of plan) boNghich.delete(p.item); xongP({ plan, sau, moi, boNghich, d: diemB(sau) }); };
      // Nhanh: mỗi mảnh 1 lượt theo thứ tự ưu tiên · Kỹ: bắt đầu từ cách đang xếp (hoặc trống nếu tránh nghịch), thêm rồi thay từng mảnh
      const VONG = kieu === 'nhanh' ? 1 : 3;
      const buoc = () => { const t0 = performance.now();
        while (performance.now() - t0 < 25) {
          {
            if (!sim._ky) { sim._ky = 1; sim.kinhMach.manh = nv.kinhMach.manh.filter((p) => !camMa(p.item)).map((p) => ({ ...p }));   /* tm3: tháo đồ ma đạo đang gắn */
              if (tranhX) { let km0 = tinh(sim); let lan = 0; while (km0 && (km0.diemNghich || 0) > 0 && sim.kinhMach.manh.length && lan++ < 30) {   // tháo đúng món gây nghịch
                let tot = -1, tn = 1e9; for (let k = 0; k < sim.kinhMach.manh.length; k++) { const bo = sim.kinhMach.manh.splice(k, 1)[0]; const n2 = tinh(sim)?.diemNghich || 0; sim.kinhMach.manh.splice(k, 0, bo); if (n2 < tn) { tn = n2; tot = k; } }
                if (tot < 0) break; boNghich.add(sim.kinhMach.manh[tot].item); sim.kinhMach.manh.splice(tot, 1); km0 = tinh(sim); } }
              best = diemB(tinh(sim)); for (const p of sim.kinhMach.manh) conLai.delete(p.item); vong = 0; return setTimeout(buoc, 0); }
            if (vong >= VONG || performance.now() > han) return xong();   // 4.2: tối đa ~2 giây, chia lát ≤ 50 ms để màn hình không đơ
            const het = () => performance.now() - t0 > 50 || performance.now() > han;
            /* tm4-1115 (Huy: "Luôn tránh nghịch" để trống nhiều ô): trước chỉ thử 30 món phẩm cao nhất mỗi lượt; khi tránh nghịch, phần lớn món đó bị loại nên ô trống mãi dù túi còn món phẩm thấp hơn hợp ô.
               Giờ thử lần lượt MỌI món còn lại theo phẩm (mỗi đợt 30, tới khi hết giờ), món đã thử trong lượt không thử lại. */
            const dot30 = () => [...conLai].filter((id) => !sim._thu.has(id)).sort((x, y) => (ct.items.get(y)?.pham_cap || 0) - (ct.items.get(x)?.pham_cap || 0)).slice(0, 30);
            if (!sim._st) { sim._doi = false; sim._thu = new Set(); sim._ds = dot30(); sim._st = 1; }
            if (sim._st === 1) { while (true) { while (sim._ds.length) { if (het()) break; const id = sim._ds.shift(); if (!conLai.has(id)) continue; sim._thu.add(id); const top = tryPiece(id); if (top && top.s > best + 1e-6) { sim.kinhMach.manh.push(top.p); best = top.s; conLai.delete(id); sim._doi = true; } }
                if (sim._ds.length || het()) break; sim._ds = dot30(); if (!sim._ds.length) break; }
              if (sim._ds.length || (het() && performance.now() <= han && dot30().length)) break; sim._st = 2; sim._k = sim.kinhMach.manh.length - 1; }
            if (sim._st === 2) { for (; sim._k >= 0; sim._k--) { if (het()) break; const k = Math.min(sim._k, sim.kinhMach.manh.length - 1); if (k < 0) break; const bo = sim.kinhMach.manh.splice(k, 1)[0]; const goc = diemB(tinh(sim)); let tot = null;
                for (const id of [bo.item, ...[...conLai].slice(0, 14)]) { const top = tryPiece(id); if (top && (!tot || top.s > tot.s)) tot = { ...top, id }; }
                if (tot && tot.s > best + 1e-6 && tot.id !== bo.item) { sim.kinhMach.manh.push(tot.p); best = tot.s; conLai.delete(tot.id); conLai.add(bo.item); sim._doi = true; }
                else if (goc > best + 1e-6) { best = goc; conLai.add(bo.item); sim._doi = true; }
                else sim.kinhMach.manh.splice(k, 0, bo); }
              if (sim._k >= 0 && performance.now() <= han) break; }
            if (sim._st === 2) { if (kieu === 'nhanh' || thaoMax() < 2) { sim._st = 0; vong = sim._doi ? vong + 1 : VONG; break; } sim._st = 3; { const L0 = sim.kinhMach.manh, dA = diemB(tinh(sim)); const gp = L0.map((_, k) => { sim.kinhMach.manh = L0.filter((_, j) => j !== k); const v = dA - diemB(tinh(sim)); return v; }); sim.kinhMach.manh = L0; sim._tt = L0.map((_, k) => k).sort((a1, b1) => gp[a1] - gp[b1]); } sim._g = toHop(sim.kinhMach.manh.length, 2, thaoMax()); }   /* món góp ít xét trước */
            /* tm3 (Huy: tháo nhiều món cùng lúc): cách Kỹ thêm pha tháo 2 món một lúc rồi lấp lại tham lam (2 món đó + mảnh còn lại phẩm cao), nhận nếu tổng tăng.
               Cách cũ chỉ đổi từng món một nên kẹt khi phải bỏ 2 món nhỏ mới đặt được 1 món lớn. */
            if (sim._st === 3) { const L = sim.kinhMach.manh; let nhan = false, conTH = true;
              while (true) { if (het()) break; const nx = sim._g.next(); if (nx.done) { conTH = false; break; } const boS = nx.value.map((i) => sim._tt[i]);
                const ra = boS.map((k) => L[k].item); sim.kinhMach.manh = L.filter((_, k) => !boS.includes(k)).map((q) => ({ ...q })); let cur = diemB(tinh(sim)); const pool = new Set([...ra, ...[...conLai].slice(0, 14)]);
                for (let lan = 0; lan < boS.length + 2 && pool.size; lan++) { let tt = null; for (const id of pool) { const top = tryPiece(id); if (top && (!tt || top.s > tt.s)) tt = { ...top, id }; } if (!tt || tt.s <= cur + 1e-6) break; sim.kinhMach.manh.push(tt.p); cur = tt.s; pool.delete(tt.id); }
                if (cur > best + 1e-6) { best = cur; for (const id of ra) conLai.add(id); for (const q of sim.kinhMach.manh) conLai.delete(q.item); sim._doi = true; nhan = true; break; }
                sim.kinhMach.manh = L; }
              if (!nhan && conTH && performance.now() <= han) break; }
            sim._st = 0; vong = sim._doi ? vong + 1 : VONG; break; } }
        baoTien(sim.kinhMach.manh.length + ' mảnh · vòng ' + (vong + 1) + '/' + VONG); setTimeout(buoc, 0); };
      setTimeout(buoc, 0);
    });
    const nvMoc = structuredClone(nv); nvMoc.kinhMach.mastery = {}; const moc = tinh(nvMoc); const maGan = [...new Set((nv.kinhMach.manh || []).filter((p) => camMa(p.item)).map((p) => p.item))];
    /* chọn cách xếp như nút ✨ (Tự cân nhắc nghịch…). Đang gắn đồ ma đạo thì cách đang xếp không được giữ. ms: thời gian mỗi lần giải */
    const chon = async (tien, ms) => { let R; let giuNghich = null;
      if (cheNghich === 'cho') R = await giai(false, tien(''), ms ? ms * 2 : undefined);
      else if (cheNghich === 'tranh') R = await giai(true, tien(''), ms ? ms * 2 : undefined);
      else { const A = await giai(true, tien(' (1/2)'), ms || 1000); const B = await giai(false, tien(' (2/2)'), ms || 1000);
        const dMoc = maGan.length ? -1e9 : diemB(moc); const tot2 = B.d > dMoc + 1e-6 ? B : { plan: [], sau: moc, moi: new Set(), boNghich: new Set(), d: dMoc, giu: true };
        const nB = tot2.sau?.diemNghich || 0; const nA = A.sau?.diemNghich || 0;
        if (!nB) R = tot2.giu ? tot2 : (A.d >= tot2.d ? A : tot2);
        else if (!nA && A.d >= tot2.d - Math.abs(tot2.d) * 0.03) R = A;
        else { R = tot2; giuNghich = { n: nB, mat: chenh(A.sau, tot2.sau) }; } }
      const tranhR = !giuNghich && cheNghich !== 'cho'; const dM = diemB(moc);
      const hetNghich = tranhR && (moc?.diemNghich || 0) > 0 && (R.sau?.diemNghich || 0) === 0 && R.plan.length > 0;
      const tot = !R.giu && (maGan.length > 0 || R.d > dM + 1e-6 || (hetNghich && (cheNghich === 'tranh' || R.d >= dM - Math.abs(dM) * 0.03)));
      return { R, giuNghich, tranhR, hetNghich, tot, boMa: maGan.filter((id) => !R.plan.some((p) => p.item === id)) }; };
    const khacDuong = (id) => { if (!tagDuong.size) return null; const tg = safe(() => ct.items.get(id)?.tag, []) || []; if (tg.some((t) => tagDuong.has(t))) return null; const p = PHAI.find((x) => x !== phaiDuong && ((x.loc && x.loc.tag) || []).some((t) => tg.includes(t))); return p ? (p.ten || p.id) : null; };
    return { K, ct, nv, act0, mt, kieu, cheNghich, tinh, cs, DV, diem: diemB, diemThat, soMau, bamMau: !!MAUk, giai, moc, maGan, camMa, chon, khacDuong, tenDuong: phaiDuong && (phaiDuong.ten || phaiDuong.id) };
  }
  /* Gắn đúng plan bằng nút tháo / gắn mảnh của game. Lỗi: trả chuỗi. Có mảnh không gắn được: trả { loi } */
  /* tm3-2000: áp cách xếp kinh mạch theo đúng hàm game (mã 0.3.2): datManh(piece) đặt (không được chồng), goManh(index) tháo 1 mảnh (chỉ báo "Túi đầy" khi món đó
     không còn bản nào trong túi và túi hết ô), doiManh(index, {x,y,xoay}) dời / xoay chính mảnh đó tại chỗ (không đụng túi), goHetManh() tháo hết (cần đủ ô trống).
     Không tháo hết nữa: giữ mảnh đã đúng, dời mảnh cùng món sang chỗ mới, đặt món mới vào chỗ trống TRƯỚC (đặt xong túi bớt một loại), rồi mới tháo món bị bỏ; lặp tới khi xong
     hoặc hết bước đi được. Mỗi bước kiểm bằng kiemTraDat của game. Không xong thì KM_LOI ghi lý do (lời game). */
  let KM_LOI = '';
  const kmKhoaManh = (p) => !p ? '' : p.item + '|' + p.x + '|' + p.y + '|' + (p.xoay || 0);
  function kmApDung(plan) { const K = C('character/kinh_mach'); const b2 = safe(() => K.banViec(ctxNow()), null); if (b2) return b2;
    const g = G(); const ct = safe(() => ctxNow().content, null); const nvS = () => TT.game.state.run.nhanVat; const st = () => nvS().kinhMach.manh;
    const loiGame = () => safe(() => TT.game.state.error, null); const LOG = [];
    /* tm3-2030: game KHÔNG ném lỗi mà ghi vào state.error → xét thành công theo kết quả thật (số mảnh / vị trí), lỗi lấy từ state.error */
    const thu = (f, ok, ten) => { let e = null; try { f(); } catch (e1) { e = String((e1 && e1.message) || e1); } if (ok()) return null; e = e || String(loiGame() || 'game không làm (không rõ lý do)'); if (LOG.length < 12) LOG.push(ten + ': ' + e); return e; };
    const goI = (i) => { const it0 = (st()[i] || {}).item; if (daThuGo.has(it0)) return 'Túi đầy'; const n0 = st().length; const e = thu(() => g.goManh(i), () => st().length < n0, 'tháo ' + (safe(() => itemName(ctxNow(), it0), it0) || '#' + i)); if (e && /túi/i.test(e)) daThuGo.add(it0); return e; };
    const datP = (p) => { const n0 = st().length; const e = thu(() => g.datManh({ ...p }), () => st().length > n0, 'đặt ' + (safe(() => itemName(ctxNow(), p.item), p.item) || p.item)); if (!e) daThuGo.clear(); return e; };
    const doiI = (i, t) => thu(() => g.doiManh(i, { x: t.x, y: t.y, xoay: t.xoay || 0 }), () => { const q = st()[i]; return !!q && q.x === t.x && q.y === t.y && (q.xoay || 0) === (t.xoay || 0); }, 'dời #' + i);
    const kt = (p, i) => (typeof K.kiemTraDat === 'function' && ct ? safe(() => K.kiemTraDat(nvS(), ct, p, i === undefined ? -1 : i), null) : null);
    const muon = new Map(plan.map((p) => [p.item, { item: p.item, x: p.x, y: p.y, xoay: p.xoay || 0 }])); const khoaMuon = new Set([...muon.values()].map(kmKhoaManh)); let loiCuoi = ''; let tuiDay = false; const daThuGo = new Set();
    const xong = () => st().length === muon.size && st().every((q) => khoaMuon.has(kmKhoaManh(q)));
    for (let lan = 0; lan < 2 && !xong(); lan++) { daThuGo.clear(); for (let buoc = 0; buoc < 80 && !xong(); buoc++) {   /* tm3-2100 (Huy): thử lại thêm 1 lần, vẫn không được thì trả lại như cũ */ let tien = false; const cur = st().map((q) => ({ ...q }));
      /* 1. món giữ lại mà sai chỗ: dời tại chỗ */
      for (let i = 0; i < cur.length && !tien; i++) { const t = muon.get(cur[i].item); if (!t || kmKhoaManh(cur[i]) === kmKhoaManh(t)) continue; if (kt(t, i)) continue; const e = doiI(i, t); if (!e) tien = true; else loiCuoi = e; }
      if (tien) continue;
      /* 2. món mới: đặt vào chỗ trống */
      for (const t of muon.values()) { if (tien) break; if (st().some((q) => q.item === t.item)) continue; const e0 = kt(t); if (e0) { loiCuoi = String(e0); continue; } const e = datP(t); if (!e) tien = true; else loiCuoi = e; }
      if (tien) continue;
      /* 3. tháo món bị bỏ (món chặn chỗ của món mới trước) */
      const bo = cur.map((q, i) => ({ q, i })).filter((x) => !muon.has(x.q.item));
      for (const x of bo) { const e = goI(x.i); if (!e) { tien = true; break; } if (/túi/i.test(e)) tuiDay = true; else loiCuoi = e; }
      if (tien) continue;
      /* 4. món giữ lại sai chỗ mà dời không được (vướng nhau): tháo ra để đặt lại */
      for (let i = 0; i < cur.length && !tien; i++) { const t = muon.get(cur[i].item); if (!t || kmKhoaManh(cur[i]) === kmKhoaManh(t)) continue; const e = goI(i); if (!e) tien = true; else if (/túi/i.test(e)) tuiDay = true; else loiCuoi = e; }
      if (tien) continue;
      /* 5. tm3-2015 (túi đầy, không tháo được): dời mảnh đang chặn sang chỗ hợp lệ khác (doiManh không đụng túi) để món mới có chỗ đặt */
      for (const t of muon.values()) { if (tien) break; if (st().some((q) => q.item === t.item) || !kt(t)) continue; const c2 = st().map((q) => ({ ...q }));
        const chan = c2.map((q, i) => i).filter((i) => !kt(t, i)).sort((a, b) => (muon.has(c2[a].item) ? 1 : 0) - (muon.has(c2[b].item) ? 1 : 0));
        for (const i of chan) { if (tien) break; const q0 = c2[i]; if (muon.has(q0.item) && kmKhoaManh(q0) === kmKhoaManh(muon.get(q0.item))) continue;
          const pos = (safe(() => K.validPlacements(nvS(), ct, q0.item, [0, 1, 2, 3], i), []) || []).filter((v) => v && typeof v.x === 'number').slice(0, 60);
          for (const v of pos) { const e = doiI(i, v); if (e) continue; if (!kt(t)) { const e2 = datP(t); if (!e2) { tien = true; break; } }
            doiI(i, q0); } } }
      if (!tien) break; } }
    CTX_RUN = null; DATA_VER++;
    if (xong()) { KM_LOI = ''; return null; }
    { const datHet = [...muon.values()].every((t) => st().some((q) => kmKhoaManh(q) === kmKhoaManh(t))); const du0 = st().filter((q) => !muon.has(q.item)).length;
      if (datHet) { KM_LOI = ''; if (du0) act('xếp kinh mạch: đủ mảnh mới, còn ' + du0 + ' mảnh cũ chưa tháo được (túi đầy) nên vẫn gắn ở chỗ trống'); return null; } }   /* đủ món mới, món cũ còn dư vẫn gắn ở chỗ khác: không hại */
    const thieu = [...muon.values()].filter((t) => !st().some((q) => kmKhoaManh(q) === kmKhoaManh(t))).length; const thua = st().filter((q) => !muon.has(q.item)).length;
    KM_LOI = 'còn ' + thieu + ' mảnh chưa đặt đúng' + (thua ? ', ' + thua + ' mảnh cũ chưa tháo được' : '') + (tuiDay ? ' vì TÚI ĐẦY: cần trống khoảng ' + Math.max(1, thua) + ' ô trong túi (kinh mạch cũng không còn chỗ để dời tạm)' + (() => { const sv0 = safe(() => G().shopView(), null); const ban = new Set(((sv0 && sv0.sells) || []).filter((y) => y && !y.lockedReason && (y.unitPrice || 0) > 0).map((y) => y.itemId)); const L = (safe(() => donTuiDeXuat(ctxNow()), []) || []).map((x) => ({ x, b: ban.has(x.id) })).sort((a, b) => b.b - a.b).slice(0, 5).map(({ x, b }) => x.it.ten + (x.n > 1 ? ' ×' + x.n : '') + (sv0 && sv0.sells ? (b ? ' (bán được ở đây)' : ' (tiệm này không thu)') : ''));   /* tm3-2130: ưu tiên món bán được ngay ở tiệm đang đứng */ return L.length ? '. Gợi ý bán / nộp: ' + L.join(', ') + ' (Túi đồ → 🧹)' : '. Bán / nộp bớt vài món'; })() + ', rồi mod xếp lại.' : (loiCuoi ? ' (game báo: ' + loiCuoi + ')' : '')) + (LOG.length ? ' · nhật ký: ' + LOG.slice(-6).join('; ') : '');   /* tm3-2045: lỗi gốc (túi đầy) trước, kèm món rác cụ thể */
    return { loi: Math.max(1, thieu) }; }
  /* Tự xếp kinh mạch tự động (CFG.kmTuDong): túi / kinh mạch / cảnh giới / tùy chọn đổi thì tính lại lúc rảnh, tốt hơn rõ (≥ 1%) hoặc cần tháo đồ ma đạo thì tự áp */
  const KM_TD = { k: '', dang: false, t: 0 };
  /* tm3 (Huy): món kinh mạch (túi + vừa tháo) không nằm trong cách xếp đang dùng sau lần tự xếp gần nhất, kèm lý do → viền xanh lam chấm (vdQuet) */
  const KM_LOAI = new Map();
  function kmGhiLoai(M, C0, apDung) { const R = C0.R; const ct = M.ct; const nv = M.nv; const K = M.K; KM_LOAI.clear();
    const cu = (nv.kinhMach.manh || []).map((p) => p.item); const dung = new Set(apDung && !R.giu ? R.plan.map((p) => p.item) : cu); const moi = [...dung].filter((id) => !cu.includes(id));
    const MTT = { chien: 'Chiến đấu', bequan: 'Bế quan', dotpha: 'Đột phá' }[M.mt] || M.mt;
    const ids = new Set([...cu, ...Object.keys(nv.tuiDo || {}).filter((id) => nv.tuiDo[id] > 0 && safe(() => K.laManh(ct.items.get(id)), false))]);
    const boK = safe(() => boMonKhac(nv), new Set()) || new Set();   /* tm4-1115: món nằm trong bộ khác không phải món bị bỏ */
    for (const id of ids) { if (dung.has(id) || id === nv.natal?.item || boK.has(id)) continue; let ly;
      if (M.camMa(id)) ly = 'đồ ma đạo (ma khí): tự xếp không gắn';
      else if (R.boNghich && R.boNghich.has(id)) ly = 'gây nghịch kinh mạch';
      else { const k = M.khacDuong(id); ly = k ? 'thuộc đường ' + k + ', không phải đường ' + (M.tenDuong || 'đang tu') : 'không lọt cách xếp tốt nhất (mục tiêu ' + MTT + ')'; }
      if (cu.includes(id) && apDung) ly = 'bị tháo khỏi kinh mạch' + (moi.length ? ', thay bằng ' + moi.map((x) => itemName({ content: ct }, x)).join(', ') : '') + ' · ' + ly;
      KM_LOAI.set(id, ly); }
    VD.t = 0; safe(vdQuet); }
  /* tm3 (Huy chọn "lâu dài thuần"): so cách đang gắn với cách gắn của build (chỉ phần đồ đã có), cả hai tính như mọi món đã đủ lực.
     Build tốt hơn ≥ 0,5% thì gắn theo build, kể cả khi lúc đầu yếu hơn vì 50% lực (phải gắn mới lĩnh ngộ). Trả undefined khi không có build / chưa có món nào của build. */
  function kmTheoBuild(ctx) { const B = CFG.kmBuild; const nv = ctx.run.nhanVat; if (!B || B.seed !== seedKey() || (!CFG.kmChot && B.cg !== (nv.canhGioi || 0))) return undefined;
    const co = new Set([...Object.keys(nv.tuiDo || {}).filter((id) => nv.tuiDo[id] > 0), ...(nv.kinhMach.manh || []).map((q) => q.item)]); if (!B.mua.some((id) => co.has(id))) return undefined;
    const M = kmMay(ctx); if (!M) return undefined; const sub = B.plan.filter((q) => co.has(q.item)); const f = structuredClone(nv); f.kinhMach.mastery = {};
    const dCur = M.diem(M.tinh(f)); const dCurT = M.diemThat(M.tinh(f)); f.kinhMach.manh = sub.map((q) => ({ ...q })); const dSub = M.diem(M.tinh(f)); const dSubT = M.diemThat(M.tinh(f));
    if (!(dSub > dCur + Math.abs(dCur) * 0.005) || JSON.stringify(sub) === JSON.stringify(nv.kinhMach.manh)) return false;
    const cu = nv.kinhMach.manh.map((q) => ({ ...q })); const e = kmApDung(sub);
    if (typeof e === 'string') { KM_LOI = KM_LOI || e; act('xếp theo build: ' + e); return false; } if (e && e.loi) { const lo = KM_LOI; safe(() => kmApDung(cu)); KM_LOI = 'gắn theo build hỏng ' + e.loi + ' mảnh' + (lo ? ' (' + lo + ')' : (safe(() => TT.game.state.error, '') ? ' (game báo: ' + TT.game.state.error + ')' : '')) + ', đã trả lại như cũ'; act('xếp theo build: ' + KM_LOI); return false; }
    CFG.kmCu = cu; saveCfg(); const tin = 'Gắn kinh mạch theo build mục tiêu (khi đủ lực ' + (dSubT >= dCurT ? 'mạnh hơn ~' : 'yếu hơn ~') + Math.round(Math.abs(dSubT - dCurT) / Math.max(1, Math.abs(dCurT)) * 100) + '%' + (M.bamMau ? ', bám build mẫu' : '') + '; món mới gắn cần thời gian lĩnh ngộ)'; act(tin); toast('🎯 ' + tin); safe(() => feed('🎯 ' + tin + ' (Hoàn tác ở mục Kinh mạch)')); DATA_VER++; return true; }
  function kmTuDong(ctx) {
    if (!CFG.kmTuDong || KM_TD.dang || !ranhViec(ctx) || inTrip() || Date.now() - KM_TD.t < 15000) return;
    const K = C('character/kinh_mach'); if (!K.laManh || safe(() => K.banViec(ctx), 'x')) return;
    const nv = ctx.run.nhanVat; const tui = Object.keys(nv.tuiDo || {}).filter((id) => nv.tuiDo[id] > 0 && safe(() => K.laManh(ctx.content.items.get(id)), false)).sort().join(',');
    const kh = seedKey() + '|' + safe(() => C('character/meridianLoadout').activeLoadout(nv), 0) + '|' + JSON.stringify(nv.kinhMach.manh) + '|' + tui + '|' + nv.canhGioi + '.' + nv.tieuCanhGioi + '|' + [CFG.kmMuc, CFG.kmDuong, CFG.kmKieu, CFG.kmNghich, CFG.kmNghichCD, CFG.choMa, (CFG.kmCam || []).join('+'), CFG.kmThaoMax, CFG.kmBamMau, CFG.kmBamMauHs].join(',');
    if (kh === KM_TD.k) return;
    /* tm3 (Huy: "Auto build lại đồ"): túi có món kinh mạch mới / lên cảnh giới / đổi mục tiêu → tự lập lại build mục tiêu ngoài cửa hàng
       (đồ đang có + món còn thiếu của build + món ở các cửa hàng đã mở). Vẫn giữ ngưỡng: build mới chỉ thay build cũ khi mạnh hơn > 10% (trừ khi lên đại cảnh giới / đổi mục tiêu). Xong rồi mới xếp theo build. */
    if (CFG.kmBuildTuDong) { const bk = seedKey() + '|' + [...new Set([...tui.split(','), ...(nv.kinhMach.manh || []).map((q) => q.item)])].filter(Boolean).sort().join(',') + '|' + nv.canhGioi + '|' + [CFG.kmMuc, CFG.kmDuong, CFG.kmNghich, CFG.kmNghichCD, CFG.choMa, CFG.kmBamMau, CFG.kmBamMauHs].join(',');
      if (bk !== KM_TD.bk) { KM_TD.bk = bk; const cu = JSON.stringify(CFG.kmBuild || null); KM_TD.dang = true; KM_TD.t = Date.now();
        muaCombo(ctx, { offers: [], wallet: 0, currency: 'cong_hien' }).then(() => { const moi = JSON.stringify(CFG.kmBuild || null); if (moi !== cu) { MUA.combo = null; const B = CFG.kmBuild; const tin = 'Tự lập lại build mục tiêu' + (B ? ': ' + B.mua.map((id) => itemName(ctxNow() || ctx, id)).join(', ') : ''); act(tin); safe(() => feed('🎯 ' + tin)); DATA_VER++; } })
          .catch((er) => note(er)).finally(() => { KM_TD.dang = false; KM_TD.k = ''; KM_TD.t = 0; }); return; } }
    { const kb = safe(() => kmTheoBuild(ctx), undefined); if (kb === true) { KM_TD.k = kh; KM_TD.t = Date.now(); return; } }   /* tm3: có build và gắn theo build tốt hơn → gắn theo build. Không thì (Huy chọn) chạy bộ giải chung với đồ đang có: món rơi ngoài build mà tốt hơn đồ đang gắn ≥ 1% thì gắn tạm.
       Không vòng lặp: mỗi lần đổi đều phải tăng điểm (tính như đủ lực), mua thêm món build làm cách gắn theo build vượt lên thì lần sau tự chuyển về build. Build mục tiêu / gợi ý mua không đổi. */
    const M = safe(() => kmMay(ctx), null); if (!M) return; KM_TD.dang = true; KM_TD.t = Date.now(); const truoc = JSON.stringify(nv.kinhMach.manh);
    M.chon(() => () => {}, 700).then((C0) => { KM_TD.dang = false;
      const c2 = ctxNow(); if (!c2 || !ranhViec(c2) || inTrip() || safe(() => K.banViec(c2), 'x')) return;   // đang bận: lần sau tính lại
      if (JSON.stringify(c2.run.nhanVat.kinhMach.manh) !== truoc) return;
      KM_TD.k = kh; if (!C0) return; if (!C0.tot) { safe(() => kmGhiLoai(M, C0, false)); return; }
      const R = C0.R; const dM = M.diem(M.moc);
      if (!C0.boMa.length && !C0.hetNghich && R.d < dM + Math.max(1e-6, Math.abs(dM) * 0.01)) { safe(() => kmGhiLoai(M, C0, false)); return; }   // chỉ đổi khi tốt hơn rõ
      const cuList = nv.kinhMach.manh.map((p) => ({ ...p })); const e = kmApDung(R.plan);
      if (typeof e === 'string') { act('tự xếp kinh mạch: ' + e); KM_TD.k = ''; return; }
      if (e && e.loi) { const lo = KM_LOI; safe(() => kmApDung(cuList)); KM_LOI = 'tự xếp hỏng ' + e.loi + ' mảnh' + (lo ? ' (' + lo + ')' : '') + ', đã trả lại như cũ'; act('tự xếp kinh mạch: ' + KM_LOI); return; }
      CFG.kmCu = cuList; saveCfg(); KM_GIU.k = ''; safe(() => kmGhiLoai(M, C0, true));
      const A0 = M.cs(M.moc || {}), B0 = M.cs(R.sau || {}); const ds = Object.keys(B0).map((k) => [k, (B0[k] || 0) - (A0[k] || 0)]).filter(([, d]) => d >= 0.05).sort((x, y) => y[1] / (Math.abs(A0[y[0]]) + 1) - x[1] / (Math.abs(A0[x[0]]) + 1)).slice(0, 2).map(([k, d]) => k.toLowerCase() + ' +' + num(d, 1) + (M.DV[k] || ''));
      const tin = 'Tự xếp kinh mạch' + (ds.length ? ': ' + ds.join(', ') : '') + (C0.boMa.length ? ' · tháo đồ ma đạo ' + C0.boMa.map((id) => itemName(c2, id)).join(', ') : '') + (C0.hetNghich ? ' · hết nghịch' : '');
      act(tin); toast('🧘 ' + tin); safe(() => feed('🧘 ' + tin + ' (Hoàn tác ở mục Kinh mạch)')); DATA_VER++;
    }).catch((er) => { KM_TD.dang = false; note(er); });
  }
  // Tỉ lệ lộ ma khí theo game: __HTT_MA()
  safe(() => { window.__HTT_MA = () => { const c = ctxNow(); if (!c) return 'chưa vào kiếp'; const r = c.run; const sm = typeof r.flags?.mon_phai === 'string' ? r.flags.mon_phai : null;
    return { son_mon: sm && placeName(c, sm), ti_le_ve_son_mon: sm ? maRui(c, sm) : null, ti_le_noi_dang_dung: maRui(c, r.viTri), do_ma_gan_kinh_mach: maTrenNguoi(c).map((id) => itemName(c, id) + ' (' + maSchool(c.content.items.get(id)) + ')'), tong_ma: tongLaMa(c), choMa: !!CFG.choMa }; }; });
  // Dò dữ liệu món (tìm cách game đánh dấu đồ ma đạo): __HTT_DO('item.huyet_hoa_cham') hoặc __HTT_DO('Huyết Hỏa Châm')
  safe(() => { window.__HTT_DO = (q) => { const c = ctxNow(); if (!c) return 'chưa vào kiếp'; let it = c.content.items.get(q); if (!it) for (const x of c.content.items.values()) if (x.ten === q) { it = x; break; }
    if (!it) return 'không thấy món'; return { mon: JSON.parse(JSON.stringify(it)), laDoMa: laDoMa(c.content, it.id), phaiMa: safe(() => [...c.content.schools.values()].filter((x) => /ma|ta/.test(String(x.id))).map((x) => ({ id: x.id, ten: x.ten, tag: x.loc && x.loc.tag })), null) }; }; });
  // Dò hàm của game (để nối nút Nộp / Bán): __HTT_HAM('ban|nop|sell|quyen|tang') → tên hàm + dòng đầu mã
  safe(() => { window.__HTT_HAM = (q) => { const re = new RegExp(q || 'ban|nop|sell|quyen|tang|donate|cong', 'i'); const out = {}; let o = TT.game;
    while (o && o !== Object.prototype) { for (const n of Object.getOwnPropertyNames(o)) { if (!re.test(n) || out[n]) continue; const f = safe(() => TT.game[n], null); out[n] = typeof f === 'function' ? String(f).replace(/\s+/g, ' ').slice(0, 220) : typeof f; } o = Object.getPrototypeOf(o); }
    const core = {}; for (const m of Object.keys(TT.core || {})) { const ks = safe(() => Object.keys(TT.core[m]).filter((k) => re.test(k)), []); if (ks.length) core[m] = ks; } return { game: out, core }; }; });
/*@HET km_tu*/
/*@KHOI che_tao v1*/
  // ── Công thức chế tạo: đủ donPhuong của game ──
  const NGHE = { luyen_dan: '⚗ Luyện đan', che_phu: '📜 Chế phù', luyen_bao: '🔨 Luyện bảo', tran_phap: '🧭 Trận pháp' };
  const NGUON_DP = { pho_bien: 'phổ biến: thường bán ở tiệm sách, phường thị', tong_mon: 'tông môn truyền dạy', hiem: 'hiếm: cơ duyên, bí cảnh, đấu giá', bi_truyen: 'bí truyền' };
  const ECO = () => C('balance/economy');
  // Kệ hàng thật: với mỗi nơi đã khám phá, tiệm nào mở ở đó (matchesPlace) và kệ hiện có món gì (shopItemsAt) — đúng hàm game, tính nền từng mẩu
  const SHOP = { key: '', busy: false, idx: null, done: 0, total: 0 };
  const KM_GIU = { k: '', tom: null, out: null, KQ: null };
  // 4.2: mức nguy hiểm yêu thú để hiển thị: nhớ theo kiếp + vị trí + năm (≈ 1 tháng game), không gọi lại mỗi lần vẽ
  const RUI = { k: '', m: new Map() };
  const ruiRo = (id, dd) => { const r = runNow(); const k = (r ? seedKey() + '|' + r.viTri + '|' + Math.floor((r.nam || 0) * 12) + '|' + (r.nhanVat?.canhGioi ?? '') + (r.nhanVat?.tieuCanhGioi ?? '') : ''); if (k !== RUI.k) { RUI.k = k; RUI.m.clear(); }
    const kk = id + '|' + (dd ? 1 : 0); if (!RUI.m.has(kk)) RUI.m.set(kk, safe(() => G().huntRisk(id, dd)?.level, null)); return RUI.m.get(kk); };
  async function buildShopIndex(ctx, after) {
    const key = seedKey() + '|' + Math.floor(ctx.run.nam); if (SHOP.key === key && SHOP.idx) return; if (SHOP.busy) { if (after) (SHOP.cho = SHOP.cho || []).push(after); return; }
    const D = C('encounter/director'); const M = C('encounter/shop/market'); if (!D.matchesPlace || !M.shopItemsAt) return;
    SHOP.busy = true; await tick(); await tick(); const idx = new Map(); const shops = [...ctx.content.encounters.values()].filter((e) => e.kind === 'cua_hang');
    const slots = ctx.run.daKhamPha.slice(); SHOP.total = slots.length; SHOP.done = 0; SHOP.t0 = performance.now();
    for (let i = 0; i < slots.length; i++) {
      const s0 = slots[i];
      for (const e of shops) { if (!(() => { try { return D.matchesPlace(ctx, e, s0); } catch (e2) { return false; } })()) continue;
        for (const it of safe(() => M.shopItemsAt(ctx, [e.id], s0), []) || []) { if (!idx.has(it)) idx.set(it, []); idx.get(it).push({ ten: e.ten, slot: s0, dg: !!e.dau_gia || /đấu giá/i.test(e.ten || ''), rong: / rong$/i.test(e.ten || '') /* 4.3 lưu động */ }); } }
      SHOP.done = i + 1; if (performance.now() - SHOP.t0 > 8) { await new Promise((r) => ranh(r, 400)); SHOP.t0 = performance.now(); }   // 4.2: lát ≤ 8 ms, chạy lúc máy rảnh
    }
    SHOP.idx = idx; SHOP.key = key; SHOP.busy = false; act('chỉ mục kệ hàng: ' + idx.size + ' món'); if (after) safe(after); for (const f of (SHOP.cho || []).splice(0)) safe(f);
  }
  const GRADE_RULE = (it) => { const p = it?.pham_cap ?? 0; return p <= 5 ? 'Theo luật game, món ' + (PHAM[p] || '') + ' phẩm (tới Thiên phẩm) có thể lên kệ tiệm thường như Phường thị tu sĩ, Tiệm tạp hóa… nếu đúng loại hàng của tiệm.'
    : p === 6 ? 'Theo luật game, Tiên phẩm chỉ lên kệ Phân hội Vạn Bảo, tiệm ở kinh đô hoặc đại tông môn; ngoài ra là đấu giá, cơ duyên.' : 'Theo luật game, phẩm này không lên kệ tiệm thường: chỉ có qua đấu giá, cơ duyên, bí cảnh.'; };
  const whereBuy = (ctx, id, max) => { const l = SHOP.idx?.get(id) || []; return l.map((x) => ({ ...x, y: travelY(ctx, x.slot) })).sort((p, q) => (p.y ?? 1e9) - (q.y ?? 1e9)).slice(0, max || 3); };
  const whereBuyText = (ctx, id) => { const w = whereBuy(ctx, id, 3); return w.length ? '🏪 ' + w.map((x) => x.ten + (x.rong ? ' (lưu động)' : '') + ' · ' + placeName(ctx, x.slot) + (x.y !== null ? ' (' + (x.y === 0 ? 'tại đây' : yrs(x.y)) + ')' : '')).join(' · ') : null; };

/*@HET che_tao*/
  // ───── 4.3: sự kiện đang gặp (mô tả từng lựa chọn, trong khung mod, không chèn vào màn game) · việc đã nhận (thưởng) ─────
  // 4.3: kỹ nghệ — bậc, kinh nghiệm còn thiếu, cảnh giới cần (bảng BAC_NGHE của game)
  function kyNghe(a, ctx) { const LC = C('progress/luyen_che'); const NG = LC.NGHE; const BN = LC.BAC_NGHE; const nv = ctx.run.nhanVat; if (!NG || !Array.isArray(BN)) return;
    const CS = { than_thuc: 'thần thức', ngo_tinh: 'ngộ tính', dao_tam: 'đạo tâm', can_cot: 'căn cốt', the_chat: 'thể chất', khi_van: 'khí vận' };
    const ds = Object.keys(NG).filter((k) => nv.nghe && nv.nghe[k]); if (!ds.length) return;
    a.append(fold('ct_nghe', '📈 Kỹ nghệ (' + ds.length + ')', ds.map((k) => (NG[k].ten || k) + ' ' + ((NG[k].tenBac || [])[nv.nghe[k].bac] || '')).join(' · '), (b) => { for (const k of ds) { const d = NG[k]; const x = nv.nghe[k]; const bac = x.bac || 0; const ke = BN[bac + 1];
      const t = (d.ten || k) + ': ' + ((d.tenBac || [])[bac] || 'bậc ' + bac) + ' (bậc ' + (bac + 1) + '/' + BN.length + ')';
      const du = ke && (x.kinhNghiem || 0) >= ke.kinhNghiem; const mo = ke ? 'Kinh nghiệm ' + num(x.kinhNghiem || 0) + '/' + num(ke.kinhNghiem) + (du ? ' · ✓ đủ, đi thi khảo hạch của game để lên ' : ' · lên ') + ((d.tenBac || [])[bac + 1] || 'bậc kế') + (ke.canhGioi > (nv.canhGioi || 0) ? ' (cần đạt ' + (realmName(ke.canhGioi, 0) || 'cảnh giới ' + ke.canhGioi) + ')' : '') : 'Đã tới bậc cao nhất';   // kinh nghiệm dừng ở mức trần của bậc, lên bậc qua khảo hạch
      b.append(card(t, mo + ((d.chiSo || []).length ? '\nChỉ số liên quan: ' + d.chiSo.map((c) => CS[c] || c).join(', ') : ''))); } })); }
  // 4.3 mục 10: gợi ý truyền tống theo cảnh giới — Hóa Thần thì thôi; đi bộ kịp hạn thì thôi; không thì tìm trận A → trận B gần đích; vẫn không kịp thì nói thẳng
  const DD_MEMO = new Map();
  function goiYTruyenTong(ctx, slot, han) {
    const nv = ctx.run.nhanVat; const nam = ctx.run.nam; if (!slot || typeof han !== 'number' || (nv.canhGioi || 0) >= 5) return null;
    const di = travelY(ctx, slot); if (di === null || di === undefined || di <= 0 || nam + di <= han) return null;
    const key = slot + '|' + ctx.run.viTri + '|' + Math.floor(nam * 12) + '|' + Math.round(han * 12); if (DD_MEMO.has(key)) return DD_MEMO.get(key);
    const TT = C('world/teleport'); const known = khoHam('world/teleport', 'knownArrays'); /* 4.4.1: game mới dời knownArrays, tìm cả chỗ cũ lẫn mới, không có thì im lặng */ const dests = TT.teleportDestinations; const cost = TT.teleportCost; const tf = fn('world/travel', 'travelYears'); const TY = Number(TT.TELEPORT_YEARS) || 0.05;
    let best = null;
    if (known && dests && tf) { const tu = (b, s2) => safe(() => tf({ ...ctx, run: { ...ctx.run, viTri: b } }, s2), null);
      const A = [...new Set(safe(() => known(ctx), []) || [])].map((x) => ({ x, y: travelY(ctx, x) })).filter((o) => o.y !== null && o.y !== undefined).sort((p, q) => p.y - q.y).slice(0, 3);
      for (const a of A) for (const d of (safe(() => dests(ctx, a.x), []) || []).slice(0, 40)) { const b = d.slot ?? d; if (b === a.x) continue; const by = tu(b, slot); if (by === null || by === undefined) continue;
        const t = a.y + TY + by; if (!best || t < best.t) best = { a: a.x, b, t, phi: typeof d.cost === 'number' ? d.cost : cost ? safe(() => cost(ctx, b, a.x), null) : null }; } }
    let r;
    if (best && best.t < di - 0.05 && nam + best.t <= han) r = { txt: '🌀 Đi bộ ~' + yrs(di) + ' không kịp hạn. Kịp nếu: tới trận ở ' + placeName(ctx, best.a) + ' → truyền tống tới ' + placeName(ctx, best.b) + ' → đi tiếp, tổng ~' + yrs(best.t) + (typeof best.phi === 'number' ? ' · phí ~' + num(best.phi) + ' linh thạch' : ''), slot: best.a, muc: 'vang' };
    else r = { txt: '⛔ Không kịp: đi bộ ~' + yrs(di) + (best ? ', truyền tống nhanh nhất ~' + yrs(best.t) : '') + ', mà hạn chỉ còn ' + yrs(Math.max(0, han - nam)) + '.', slot: null, muc: 'do' };
    if (DD_MEMO.size > 200) DD_MEMO.clear(); DD_MEMO.set(key, r); return r;
  }
  const dongTruyenTong = (ctx, slot, han) => { const r = goiYTruyenTong(ctx, slot, han); if (!r) return null; const l = line(r.txt, r.slot ? goBtn(ctx, r.slot) : null, MUC[r.muc]); l.style.fontSize = '12.5px'; return l; };
  // 4.3: truyền tống phù trong túi (Na Di Phù, Quy Tức Phù…) — dùng qua đúng lệnh dùng đồ của game, game tự mở màn chọn nơi đến
  function phuTT(ctx) { const tui = ctx?.run?.nhanVat?.tuiDo || {}; const out = [];
    for (const [id, n] of Object.entries(tui)) { if (!(n > 0)) continue; const it = ctx.content.items.get(id); const d = (it?.dung || []).find((x) => x && x.dung_truyen_tong_phu); if (d) out.push({ id, n, ten: it.ten, tam: d.dung_truyen_tong_phu.tam, kieu: d.dung_truyen_tong_phu.kieu }); }
    return out.sort((p, q) => (q.tam || 0) - (p.tam || 0)); }
  async function dungPhuTT(ctx, p) { const chan = safe(() => C('world/teleport').teleportBlocked(ctx), null); if (chan) { toast('🌀 ' + chan); return; }
    if (!(await hoiChac('Dùng ' + p.ten + '?', 'Tầm ' + (p.tam || '?') + ' · còn ' + p.n + ' lá. Game sẽ mở màn chọn nơi đến; không chọn thì không mất phù.'))) return;
    act('dùng ' + p.ten); WIN.close(); safe(() => G().useItem(p.id)); }
  // 4.3 mục 13: thu linh điền / cho linh thú ăn — đi qua đúng lệnh của game; mặc định chỉ nhắc, "tự làm khi rảnh" là tùy chọn
  const ranhViec = (ctx) => { const r = ctx?.run; return !!r && !r.active && !r.tran && !r.realmTrip && !r.bienCo && !r.ketThuc; };
  function lieuCam(ctx) { const nv = ctx.run.nhanVat; const s = new Set(CFG.watch || []); for (const id of nv.donPhuong || []) { const d = ctx.content.donPhuong?.get?.(id); for (const ci of d?.chu || []) s.add(ci.id); } return s; }
  function keHoachAn(ctx, f, cam) { const nv = ctx.run.nhanVat; const ct = ctx.content; const GR = C('familiar/growth'); const FM = C('familiar/familiar');
    if (safe(() => GR.isBottleneck(f), false)) return { chan: 'tới bình cảnh, cần tiến hóa/đột phá giai' };
    const stone = Number(safe(() => FM.feedStone(f.realm), 0)) || 0; const giu = Math.ceil((nv.linhThach || 0) * (Number(CFG.anGiu ?? 20) / 100));
    const L = Object.entries(nv.tuiDo || {}).filter(([id, n]) => n > 0 && !cam.has(id)).map(([id, n]) => ({ id, n, it: ct.items.get(id) }))
      .filter((x) => x.it && x.it.cho_an && (x.it.cho_an.loai || []).includes(f.kind) && !x.it.dot_pha && !(x.it.tag || []).includes('di_bao') && safe(() => FM.isTreatItem ? FM.isTreatItem(ct, f, x.id) !== false : true, true))
      .sort((p, q) => (p.it.gia || 0) - (q.it.gia || 0));
    if (!L.length) return { chan: 'không có liệu hợp (đã chừa đồ đang canh, đan đột phá, nguyên liệu luyện chế)' };
    const x = L[0]; let n = x.n; if (stone > 0) n = Math.min(n, Math.floor(Math.max(0, (nv.linhThach || 0) - giu) / stone));
    if (n < 1) return { chan: 'giữ ≥ ' + (CFG.anGiu ?? 20) + '% linh thạch nên chưa cho ăn' };
    return { id: x.id, n, stone, ten: x.it.ten }; }
  function choAn(f, k) { const PT = C('familiar/pet'); const GR = C('familiar/growth'); const FM = C('familiar/familiar');
    return G().familiarAct((T) => { const w = safe(() => FM.findFamiliar(T.run.nhanVat, f.id), null) || (T.run.nhanVat.familiars || []).find((y) => y.id === f.id); if (!w) return 'Không thấy con này';
      return w.kind === 'linh_thu' && PT.feedPet ? PT.feedPet(T, w, k.id, k.n)?.error : GR.feedFamiliar(T, w, k.id, k.n); }); }
  function thuDien(ctx) { const v = ctx.run.noiChon?.[ctx.run.viTri]; if (!v || v.chuNhan !== 'nguoi_choi' || !v.dongPhu) return 'Phải đứng ở động phủ mới thu được';
    if (!(v.dongPhu.linhDien || []).some((c) => c.chinNam <= ctx.run.nam)) return 'Chưa có cây chín'; try { G().harvestHerbs(); return null; } catch (e) { return String((e && e.message) || e); } }
  let TU_LAM_T = 0;
  function tuLamKhiRanh(ctx) { if (!(CFG.tuThu || CFG.tuAn) || !ranhViec(ctx) || AUTO.on || Date.now() - TU_LAM_T < 4000) return; TU_LAM_T = Date.now();
    if (CFG.tuThu) { const v = ctx.run.noiChon?.[ctx.run.viTri]; if (v && v.chuNhan === 'nguoi_choi' && v.dongPhu && (v.dongPhu.linhDien || []).some((c) => c.chinNam <= ctx.run.nam)) { const e = thuDien(ctx); act('tự thu linh điền' + (e ? ': ' + e : '')); if (!e) toast('🌾 Đã tự thu linh điền'); return; } }
    if (CFG.tuAn) { const cam = lieuCam(ctx); for (const f of ctx.run.nhanVat.familiars || []) { const k = keHoachAn(ctx, f, cam); if (!k.id) continue; const e = safe(() => choAn(f, k), 'lỗi'); act('tự cho ' + (f.ten || 'linh thú') + ' ăn ' + k.ten + ' ×' + k.n + (e ? ': ' + e : '')); if (!e) toast('🍖 ' + (f.ten || 'Linh thú') + ' ăn ' + k.ten + ' ×' + k.n); return; } } }
  let NL_CAM = null;
  const EV_API = {};
  const tenQuoc = (ctx, slot) => safe(() => { const id = ctx.world.info(slot).quocGia; if (!id) return ''; const q = ctx.content.quocGia.get('quoc.' + id) || ctx.content.quocGia.get(id); const m = q && (q.vao_dat || []).join(' ').match(/đất ([^.,]+? Quốc)/); return m ? m[1] : id.charAt(0).toUpperCase() + id.slice(1) + ' Quốc'; }, '');   // 4.3: tên nước lấy từ chữ của game
  function suKienDangGap(a, ctx) { if (!ctx.run.active) return; const ev = safe(() => TT.game.encounterView(), null); if (!ev || ev.done || !Array.isArray(ev.choices) || !ev.choices.length) return;
    const ct = ctx.content; const def = safe(() => ct.encounters.get(ev.id), null); const defs = def ? choiceDefs(def) : []; const sach = (x) => String(x || '').replace(/<[^>]*>/g, '').replace(/[-]/g, '').trim();
    const c0 = el('div', S.card + ';border-left:4px solid ' + MUC.vang); c0.append(el('div', 'font-weight:700;color:var(--muc);' + F(13.5), '❗ Sự kiện đang gặp: ' + (def?.ten || ev.title || '')));
    const vars0 = safe(() => TT.state().run.active?.vars, null) || {}; const cg0 = ctx.run.nhanVat.canhGioi || 0;
    ev.choices.forEach((c, i) => { const d0 = defs.find((x) => x.re.test(sach(c.text))); const pl = CFG.heLo && (d0 || c.available === false) ? safe(() => phanLoaiLC(ct, d0 ? d0.o : null, vars0, cg0, c.available), null) : null; const p = CFG.heLo && c.chance && EV_API.tiLeThat ? EV_API.tiLeThat(c) : null;
      const t = (i + 1) + '. ' + sach(c.text) + (c.available === false ? ' (chưa chọn được)' : '');
      c0.append(el('div', 'margin-top:4px;' + F(13), (pl ? pl.ic + ' ' : '') + t)); if (pl) c0.append(nodeLC(pl, p, c.risk && c.risk.level)); else if (c.chance) c0.append(el('div', S.sub, 'game báo: ' + c.chance)); });
    c0.append(el('div', S.sub + ';margin-top:4px', CFG.heLo ? 'Chọn ở màn sự kiện của game.' : 'Bật 🔮 Hé lộ (Cài đặt → Chơi) để xem lợi hại từng lựa chọn.')); a.append(c0); }
  function viecDaNhan(a, ctx) { const L = (ctx.run.viecNhan || []).filter((v) => v && (v.hetHanNam === undefined || v.hetHanNam > ctx.run.nam)); if (!L.length) return; const ct = ctx.content; const nam = ctx.run.nam;
    a.append(fold('qd_viec', '📜 Việc đã nhận (' + L.length + ')', 'Thưởng, hạn, đối thủ · chạm để xem', (b) => { for (const v of L) { const en = v.vars && v.vars.dich ? safe(() => ct.enemies.get(v.vars.dich), null) : null;
      const th = [v.thuong ? '💰 ' + num(v.thuong) + ' linh thạch' : '', v.congHien ? '🏯 ' + num(v.congHien) + ' cống hiến' : '', Array.isArray(v.danhVong) && v.danhVong[1] ? '⭐ +' + v.danhVong[1] + ' danh vọng' : '', v.hetHanNam ? '⏳ còn ' + yrs(v.hetHanNam - nam) : ''].filter(Boolean).join(' · ');
      const ty = v.slot ? travelY(ctx, v.slot) : null;
      const c = card(String(v.ten || '').replace(/[\u0002\u0003]/g, ''), th + (en ? '\n⚔ Đối thủ: ' + en.ten + ' · ' + (realmName(en.canh_gioi || 0, en.tieu_canh_gioi || 0) || '') : '') + (ty !== null ? '\n📍 ' + placeName(ctx, v.slot) + ' · ' + diMat(ty) : ''), null, v.slot ? goBtn(ctx, v.slot) : null); if (v.slot && typeof v.hetHanNam === 'number') safe(() => { const d = dongTruyenTong(ctx, v.slot, v.hetHanNam); if (d) c.append(d); }); b.append(c); } })); }
  const VIEWS = {
    /*@KHOI v_td v2*/
    td(a, ctx, again) {
      const g = G(); const need = ['huntTargets', 'huntRisk', 'targetedHunt', 'targetHuntBlock', 'encounterView', 'choose', 'closeEncounter', 'duKienTran', 'tocChienTran', 'xongTran', 'travelTo', 'travelBlockReason'].filter((k) => typeof g[k] !== 'function');
      const goItem = (gk, ik) => { for (const l of LIVE) safe(() => l.open && l.open(gk, ik)); };
      /* tm3 (Huy): mỗi ô kèm 1 dòng giải thích ngắn + mặc định; chữ dài vẫn ở ⓘ */
      const kem = (row, ngan) => { const w = el('div', 'display:grid;gap:0'); w.append(row, el('div', S.sub + ';margin:-1px 0 5px 2px', ngan)); return w; };
      // ── Tự săn: trạng thái, bộ đếm, yêu thú quanh đây ──
      a.append(section('td_san', '🗡 Tự Săn', (b) => {
        if (need.length) { b.append(lock('Tự săn tạm khóa', 'bản game này thiếu ' + need.join(', '))); return; }
        const st = el('div', S.card + ';border-left:4px solid ' + (AUTO.on ? MUC.xanh : 'var(--vien-muc)'));
        st.append(el('div', 'font-weight:700;' + F(14) + ';color:' + (AUTO.on ? MUC.xanh : 'var(--muc)'), AUTO.on ? (AUTO.mode === 'tong' ? '● Đang làm tông vụ (xem mục Tự Tông Vụ)' : '● Đang săn · lần ' + AUTO.n) : '○ Đang nghỉ'),
          el('div', S.sub, AUTO.on ? 'Mod tự đi, tự lần dấu, tự giao chiến. Bấm Dừng bất cứ lúc nào.' : (AUTO.why ? 'Lần cuối: ' + AUTO.why : 'Bấm Chạy là xong: mod tự đi, tự săn, tự chữa thương.')));
        if (!AUTO.on && inTrip()) st.append(line('🌀 Đang ở trong bí cảnh: tự săn tạm nghỉ.' + (AUTO.choTrip ? ' Ra khỏi bí cảnh là mod tự săn tiếp.' : ''), null, MUC.lam));
        const TAT = { dungThuong: false, dungTuiDay: false, dungKhiVan: false, dungDotPha: false, thoMin: 0, dungLT: 0, mauMin: 0, biVay: 'danh', khongToc: 'bo_qua' };
        if (!AUTO.on && AUTO.whyKey && AUTO.whyKey !== 'trip') { const k = AUTO.whyKey;
          st.append(row(btn('▶ Săn tiếp lần này', () => { AUTO.bypass = AUTO.bypass || {}; AUTO.bypass[k] = true; act('săn tiếp, bỏ qua ' + k); autoStart(true); again(); }, 'nut-chinh'),
            k in TAT ? btn('⚙ Tắt hẳn điều kiện này', () => { CFG.san[k] = TAT[k]; saveCfg(); act('tắt hẳn ' + k); toast('Đã tắt hẳn. Bật lại ở ⚖ Luật chung.'); AUTO.whyKey = null; again(); }, 'nut-phu') : null)); }
        const big = AUTO.on || AUTO.choTay ? btn(AUTO.choTay && !AUTO.on ? '⏸ Chờ bạn · Dừng' : '⏹ DỪNG SĂN', () => { autoStop('Đạo hữu bấm Dừng.', true); again(); }, 'nut-chinh') : btn('▶ CHẠY TỰ SĂN', async () => { const k = modTuDongKhac(); if (k.length && !CFG.dungMeo) { if (!(await hoiChac('Đang có mod ' + k.join(', ') + ' cũng tự động', 'Chạy cả hai sẽ giành nhau. Dùng tự săn của Mèo (nhớ tắt tự săn ở mod kia)?'))) return; CFG.dungMeo = true; saveCfg(); } autoStart(false, 'san'); again(); }, 'nut-chinh'); big.style.cssText += ';width:100%;min-height:48px;' + F(17); st.prepend(big);
        { const sb = statBox(ctx, false, 'san'); if (sb) st.append(sb); const Lg = (AUTO.log || []).slice(0, 3);
          for (const e of Lg) { const t = String(e.t || ''); st.append(el('div', S.sub + (/^(⏹|💀|⚠|✋)|Lỗi|lỗi/.test(t) ? ';color:#b8322a' : ''), t.slice(0, 80))); }
          if (!Lg.length) st.append(el('div', S.sub, 'Đánh quái Xanh, Vàng hợp sức · không đánh Đỏ, Tím · không đánh quái quá yếu.')); }   /* 4.6.3 */
        b.append(st);
        { const H1 = CFG.san.ht = CFG.san.ht || {}; const chip = el('div', 'display:flex;flex-wrap:wrap;gap:5px;align-items:center;margin-top:6px'); chip.append(el('span', 'font-weight:700;color:var(--muc-nhat);' + F(12.5), '🌿 Hành tẩu:'));
          for (const [k, ten] of [['bat', 'Việc tại chỗ'], ['hai', 'Hái thuốc'], ['dao', 'Đào quặng'], ['thanThuc', 'Tìm linh dược'], ['amKhi', 'Lần âm khí']]) { const on = !!H1[k]; const c = btn((on ? '✓ ' : '') + ten, () => { H1[k] = !H1[k]; saveCfg(); act('hành tẩu ' + k); again(); }, 'nut-nho');
            c.style.cssText += ';min-height:28px;padding:2px 9px;border-radius:14px;' + F(12) + (on ? ';border-color:var(--chu-do,#7a1f1a);color:var(--chu-do,#7a1f1a);font-weight:700' : ';opacity:.65'); if (k !== 'bat' && !H1.bat) c.style.opacity = '.4'; chip.append(c); }
          chip.append(iTip('Tới nơi hoang dã, mod làm thêm việc tại chỗ đã bật (trước khi săn yêu), mỗi việc mỗi nơi tối đa 1 lần / 3 năm game, chỉ chọn lựa chọn an toàn. "Việc tại chỗ" tắt thì các việc khác cũng nghỉ.')); b.append(chip); }
        b.append(fold('td_cdg', '⚙ Tùy chọn tự săn', 'Phạm vi săn', (cd) => cd.append(
          kem(hang('Phạm vi săn (số vùng)', 'Số vùng hoang dã gần chỗ bấm Chạy nhất mà mod săn. Săn sạch vùng gần nhất (3 lượt) rồi mới mở rộng ra vùng kế tiếp, vùng cũ hồi lượt thì quay lại.', soO(() => CFG.san.soVung ?? 8, (v) => { CFG.san.soVung = v; }, 1, 30)), 'Mặc định 8. Săn sạch vùng gần rồi mới ra xa.'),
          el('div', S.sub, 'Màu địch được đánh, bỏ chạy, ăn đan, khi nào dừng: chung cho mọi chế độ, ở mục ⚖ Luật chung bên dưới.'))));
        /* 4.6.3: gộp bộ đếm + 3 việc gần nhất vào khung trạng thái */
      }, true, AUTO.on ? '● đang săn' : 'Bấm Chạy rồi rảnh tay'));
      // ── Tự tông vụ (bản riêng) ──
      a.append(section('td_tm', '🏯 Tự Tông Vụ', (b) => {
        const r = ctx.run; const S0 = r && r.tongMon; const tv = safe(() => g.tongMonView && g.tongMonView(), null);
        if (!S0 || !S0.slot || !tv) { b.append(lock('Chưa vào tông môn', 'vào tông môn rồi mod tự nhận việc ở Điện nhiệm vụ')); return; }
        const dang = AUTO.on && AUTO.mode === 'tong'; const cho = AUTO.choTay && !AUTO.on && AUTO.mode === 'tong';
        const st = el('div', S.card + ';border-left:4px solid ' + (dang ? MUC.xanh : 'var(--vien-muc)'));
        st.append(el('div', 'font-weight:700;' + F(14) + ';color:' + (dang ? MUC.xanh : 'var(--muc)'), dang ? '● Đang làm tông vụ' + (AUTO.tm ? ' · đã nhận ' + AUTO.tm.n + ' việc, ' + AUTO.tm.tt + ' việc thường trực' : '') : '○ Đang nghỉ'),
          el('div', S.sub, dang ? 'Mod tự về sơn môn, nhận việc vừa sức, đi làm, đánh theo luật Tự săn. Bấm Dừng bất cứ lúc nào.' : (AUTO.mode === 'tong' && AUTO.why ? 'Lần cuối: ' + AUTO.why : 'Bấm Chạy: mod tự nhận việc Điện nhiệm vụ, làm việc thường trực, ưu tiên việc tông giao.')));
        const big = dang || cho ? btn(cho ? '⏸ Chờ bạn · Dừng' : '⏹ DỪNG TÔNG VỤ', () => { autoStop('Đạo hữu bấm Dừng.', true); again(); }, 'nut-chinh')
          : btn('▶ CHẠY TỰ TÔNG VỤ', () => { if (AUTO.on) autoStop('Đạo hữu bấm Dừng.', true); autoStart(false, 'tong'); again(); }, 'nut-chinh');
        big.style.cssText += ';width:100%;min-height:48px;' + F(17); st.prepend(big);
        const du = tv.law && tv.law.duty; if (du) st.append(line('📋 Việc tông giao: ' + (du.name || DUTY_TEN[du.kind] || du.kind) + ' ' + (du.done ?? 0) + '/' + (du.need ?? '?') + (du.yearsLeft !== undefined ? ' · còn ' + yrs(du.yearsLeft) : ''), null, du.yearsLeft !== undefined && du.yearsLeft < 1 ? MUC.do : null));
        if (du && AUTO.tm && AUTO.tm.giaoLyDo) st.append(el('div', S.sub + ';color:#b8322a', AUTO.tm.giaoLyDo));
        for (const v of tmViec(r).slice(0, 3)) st.append(line('🎯 Đang nhận: ' + tmClean(v.ten) + ' · ' + placeName(ctx, v.slot) + ' · hạn còn ' + yrs((Number(v.hetHanNam) || 0) - r.nam), null));
        { const sb = statBox(ctx, false, 'tong'); if (sb) st.append(sb); }
        if (AUTO.tm && AUTO.mode === 'tong') { const d = (Number(r.nhanVat.congHien) || 0) - AUTO.tm.ch0; st.append(el('div', S.sub, 'Cống hiến lượt này: ' + (d >= 0 ? '+' : '') + num(d) + ' · công tích ' + num(tv.congTich ?? 0))); }
        if (AUTO.mode === 'tong') for (const e of (AUTO.log || []).slice(0, 3)) { const t = String(e.t || ''); st.append(el('div', S.sub + (/^(⏹|💀|⚠|✋)|Lỗi|lỗi/.test(t) ? ';color:#b8322a' : ''), t.slice(0, 90))); }
        b.append(st);
        const bt = (label, k, tip) => batTat(label, () => !!CFG.tm[k], (v) => { CFG.tm[k] = v; }, tip);
        b.append(fold('td_tmcd', '⚙ Tùy chọn tông vụ', 'Nhận việc gì · độ khó', (cd) => { cd.append(
          nhom('Nhận việc gì',
            kem(bt('Việc trên bảng Điện nhiệm vụ', 'bang', 'Nhận việc đánh quái / ngoại vụ trên bảng, đi tới nơi, đánh theo ⚖ Luật chung. Mỗi lần nhận 1 việc, làm xong mới nhận việc khác.'), 'Mặc định: Bật.'),
            kem(bt('Việc thường trực', 'thuongTruc', 'Khi bảng không còn việc vừa sức: làm việc thường trực của điện (làm tại chỗ, không hạn) tới số lần giới hạn ở Nâng cao.'), 'Mặc định: Bật. Làm khi bảng hết việc vừa sức.'),
            kem(bt('Ưu tiên việc tông giao', 'uuTienTongGiao', 'Đang có nhiệm vụ tông giao chưa xong: trên bảng chọn trước việc được tính (việc đủ độ khó tông đòi, hoặc ngoại vụ); việc đã nhận được tính thì làm trước (trừ việc khác sắp trễ hạn).'), 'Mặc định: Bật. Quá hạn tông giao bị +15 tội.'),
            kem(bt('Làm tông giao trong sơn môn', 'giaoTaiNui', 'Trấn thủ (bế quan đúng số năm còn thiếu), giao đơn ở Bảo khố khi đủ món, việc ở nơi đặc trưng, việc chức đường. Sắp hết hạn thì về núi làm trước việc đã nhận. Không tự chọn chức đường, không tự mua món cho đơn.'), 'Mặc định: Bật.'),
            kem(bt('Tông giao được vượt độ khó', 'giaoVuotLech', 'Tông đòi việc địch cao hơn bạn (thường là Chân truyền, +1 cảnh giới) mà "Việc khó nhất" thấp hơn: riêng việc tính cho tông giao vẫn được nhận, tới đúng mức tông đòi. Trận vẫn theo màu cho phép và dự đoán thắng; thua thì bỏ chạy (ở tông ma, bỏ chạy giữa việc tông là có tội).'), 'Mặc định: Bật.'),
            kem(bt('Việc đi sứ', 'diSu', 'Đi sứ: mang thư / cống phẩm tới tông khác; trên đường có thể bị chặn.'), 'Mặc định: Bật.'),
            kem(bt('Việc hộ tống', 'hoTong', 'Hộ tống đồng môn: người đi cùng chết là việc hỏng.'), 'Mặc định: Tắt. Người đi cùng chết là hỏng việc.')),
          nhom('Độ khó',
            kem(hang('Việc khó nhất được nhận', 'So cảnh giới địch của việc với bạn. Dễ: chỉ việc địch thấp hơn · Ngang sức: tới bằng bạn · Khó: cả việc địch cao hơn 1 cảnh giới. Việc tông giao của Chân truyền cần Khó.', chonNut([[-1, 'Dễ'], [0, 'Ngang sức'], [1, 'Khó']], (v) => Number(CFG.tm.lechMax) === v, (v) => { CFG.tm.lechMax = v; saveCfg(); act('tông vụ lệch=' + v); })), 'Mặc định: Ngang sức.')),
          fold('td_tmnc', '⚙ Nâng cao', 'Trừ điểm việc khó · giới hạn mỗi lượt', (c2) => c2.append(
            kem(hang('Trừ điểm việc khó (% mỗi cảnh giới)', 'Khi chọn việc trên bảng, mỗi cảnh giới địch cao hơn bạn thì điểm của việc (cống hiến chia đường đi) bị trừ chừng này %, cộng dồn. 0: chỉ nhìn cống hiến. 100: luôn chọn việc không khó hơn mình nếu còn. Không ảnh hưởng ưu tiên tông giao.', soO(() => CFG.tm.phatKho, (v) => { CFG.tm.phatKho = v; }, 0, 100)), 'Mặc định 30: việc khó hơn 1 cảnh giới phải cho nhiều hơn ~43% cống hiến mới được chọn.'),
            kem(hang('Số việc bảng tối đa mỗi lượt', null, soO(() => CFG.tm.toiDa, (v) => { CFG.tm.toiDa = v; }, 1, 200)), 'Mặc định 20. Đủ số thì mod dừng.'),
            kem(hang('Số việc thường trực tối đa mỗi lượt', null, soO(() => CFG.tm.thuongTrucMax, (v) => { CFG.tm.thuongTrucMax = v; }, 0, 200)), 'Mặc định 10.'))),
          el('div', S.sub, 'Trận, bỏ chạy, may rủi, đồ ma đạo, khi nào dừng: theo ⚖ Luật chung. Mod không tự bỏ việc đã nhận. Về sơn môn mà game báo có nguy cơ lộ ma khí thì mod dừng trước.'));
        }));
      }, false, AUTO.on && AUTO.mode === 'tong' ? '● đang làm' : 'Điện nhiệm vụ, tông giao'));
      // ── Tự cơ duyên (tm3, Huy) ──
      a.append(section('td_cd', '🌟 Tự Cơ Duyên', (b) => {
        const dang = AUTO.on && AUTO.mode === 'cd'; const cho = AUTO.choTay && !AUTO.on && AUTO.mode === 'cd';
        const st = el('div', S.card + ';border-left:4px solid ' + (dang ? MUC.xanh : 'var(--vien-muc)'));
        st.append(el('div', 'font-weight:700;' + F(14) + ';color:' + (dang ? MUC.xanh : 'var(--muc)'), dang ? '● Đang đi cơ duyên' + (CD.muc ? ': ' + CD.muc.e.ten : '') : '○ Đang nghỉ'),
          el('div', S.sub, dang ? 'Mod đi tới cơ duyên gần nhất còn kịp, làm theo luật Tự săn. Bấm Dừng bất cứ lúc nào.' : (AUTO.mode === 'cd' && AUTO.why ? 'Lần cuối: ' + AUTO.why : 'Bấm Chạy: mod lần lượt đi làm các cơ duyên đi kịp, gần trước.')));
        const big = dang || cho ? btn(cho ? '⏸ Chờ bạn · Dừng' : '⏹ DỪNG CƠ DUYÊN', () => { autoStop('Đạo hữu bấm Dừng.', true); again(); }, 'nut-chinh')
          : btn('▶ CHẠY TỰ CƠ DUYÊN', () => { if (AUTO.on) autoStop('Đạo hữu bấm Dừng.', true); autoStart(false, 'cd'); again(); }, 'nut-chinh');
        big.style.cssText += ';width:100%;min-height:48px;' + F(17); st.prepend(big);
        { const sb = statBox(ctx, false, 'cd'); if (sb) st.append(sb); }
        if (AUTO.mode === 'cd') for (const e of (AUTO.log || []).slice(0, 3)) { const t = String(e.t || ''); st.append(el('div', S.sub + (/^(⏹|💀|⚠|✋)|Lỗi|lỗi/.test(t) ? ';color:#b8322a' : ''), t.slice(0, 90))); }
        b.append(st);
        const L = safe(() => cdDanhSach(ctx), []) || [];
        b.append(fold('cd_ds', '📜 Cơ duyên (' + L.filter((x) => !x.ly).length + ' làm được / ' + L.length + ')', 'Gần trước · bị bỏ thì ghi lý do', (b2) => {
          if (!L.length) { b2.append(el('div', S.sub, 'Chưa có cơ duyên nào trong sổ Hẹn' + (CFG.cd.chuaBiet ? '.' : ' (đang chỉ tính cơ duyên đã biết).'))); return; }
          for (const x of L.slice(0, 20)) b2.append(line((x.ly ? '✗ ' : '✓ ') + x.e.ten + ' · ' + placeName(ctx, x.e.slot) + (x.y !== null ? ' · ' + yrs(x.y) + ' đường' : '') + ' · còn ' + yrs(x.con) + (x.ly ? ' · ' + x.ly : ''), x.ly ? null : goBtn(ctx, x.e.slot), x.ly ? 'var(--muc-nhat)' : null)); }));
        b.append(fold('cd_tc', '⚙ Tùy chọn cơ duyên', 'Đường tối đa ' + CFG.cd.duongMax + ' năm', (b2) => b2.append(
          kem(hang('Đường đi tối đa (năm)', 'Cơ duyên xa hơn chừng này năm đường thì bỏ qua.', soO(() => CFG.cd.duongMax, (v) => { CFG.cd.duongMax = v; }, 0.1, 50, 0.1)), 'Mặc định 3. Xa hơn thì bỏ qua.'),
          kem(batTat('Cả cơ duyên game chưa báo', () => !!CFG.cd.chuaBiet, (v) => { CFG.cd.chuaBiet = v; }, 'Bật: cả nơi Hé lộ thấy có sự kiện sắp hết (cần bật Hé lộ).'), 'Mặc định: Tắt (chỉ đi cơ duyên game đã báo).'),
          kem(batTat('Đi lấy dị bảo', () => !!CFG.cd.diBao, (v) => { CFG.cd.diBao = v; }, 'Đi tới dị bảo chưa có đang mở trên bản đồ, đang chờ sẵn ở nơi đó, hoặc đã đủ năm chờ, theo mục Dị bảo của mod. Ghé mà chưa hiện thì bỏ qua lần này.'), 'Mặc định: Tắt. Thử nghiệm, chưa đối chiếu hết với game.'),
          kem(batTat('Vào bí cảnh', () => !!CFG.cd.biCanh, (v) => { CFG.cd.biCanh = v; }, 'Đi vào bí cảnh đang mở, đúng cảnh giới cho vào, chưa vào kỳ này. Không vào khi đang bị thương. Trong bí cảnh mod KHÔNG tự đi: bạn tự làm, ra khỏi bí cảnh là mod đi tiếp. Nên sao lưu trước.'), 'Mặc định: Tắt. Thử nghiệm; trong bí cảnh bạn tự đi.'),
          kem(batTat('Địch ngoài màu được đánh: rút lui', () => !!CFG.cd.luiKhiManh, (v) => { CFG.cd.luiKhiManh = v; }, 'Cơ duyên buộc đánh địch ngoài màu cho phép (⚖ Luật chung). Tắt: dừng hỏi bạn. Bật: rút lui (mất cơ duyên đó) rồi đi cái kế tiếp.'), 'Mặc định: Tắt (dừng hỏi bạn).'),
          el('div', S.sub, 'Trận, bỏ chạy, may rủi, đồ ma đạo: theo ⚖ Luật chung.'))));
      }, false, AUTO.on && AUTO.mode === 'cd' ? '● đang đi' : 'Đi làm cơ duyên còn kịp'));
      // ── Cài đặt săn ──
      a.append(section('td_luat', '⚖ Luật chung', (b) => {
        const one = (label, ngan, k, opts, tip) => kem(hang(label, tip, chonNut(opts, (v) => String(CFG.san[k]) === String(v), (v) => { CFG.san[k] = v; saveCfg(); act('luật ' + k + '=' + v); })), ngan);
        const bt = (label, ngan, k, tip, macDinh) => kem(batTat(label, () => CFG.san[k] ?? macDinh, (v) => { CFG.san[k] = v; }, tip), ngan);
        const mauChip = chonNut(Object.keys(MUC_TEN).map((k) => [k, mucTen(k)]), (v) => !!CFG.san.mau[v], (v) => { const m = CFG.san.mau; m[v] = !m[v]; if (!Object.values(m).some(Boolean)) { m[v] = true; toast('Phải chọn ít nhất một màu.'); } saveCfg(); act('màu ' + v + '=' + m[v]); });
        b.append(el('div', S.sub, 'Dùng chung cho Tự săn, Tự tông vụ và Tự cơ duyên. Đổi ở đây là cả ba đổi theo.'));
        b.append(nhom('⚔ Trận đấu',
          kem(hang('Màu địch được đánh', 'Màu là game dự đoán sức địch so với bạn: Xanh dễ thắng, Vàng thắng được nhưng mang thương, Đỏ khó thắng, Tím tử địa. Địch ngoài màu đã chọn thì mod không đánh.', mauChip), 'Mặc định: Xanh + Vàng.'),
          one('Trận dự đoán thua', 'Mặc định: tự bỏ chạy, chỉ ném đồ / linh thạch khi chắc thoát; không bao giờ tự đốt thọ.', 'chay', [['tu', 'Tự bỏ chạy'], ['dung', 'Dừng, hỏi tôi']], 'Theo đúng luật bỏ chạy của game, chỉ ném khi chắc thoát 100%: 1) ném linh thạch đúng giá game đòi; 2) không đủ hoặc là yêu thú thì ném đồ rẻ nhất trước, không ném đồ đã khóa và đồ từ Thiên phẩm trở lên; 3) quỷ, thi, yêu vương không nhận gì: hỏi bạn có đốt thọ (huyết độn) không.'),
          one('Trận không cho đánh nhanh', 'Mặc định: bỏ qua con đó.', 'khongToc', [['bo_qua', 'Bỏ qua con đó'], ['dung', 'Dừng, hỏi tôi']], 'Game chỉ cho tốc chiến khi địch là quái thường, không bị ép đánh và bạn không bị thương. Bỏ qua: mod bỏ chạy theo luật trên rồi không săn con đó nữa trong lượt này. Dừng: để bạn tự đánh tay.'),
          one('Bị vây, không chạy được', 'Mặc định: dừng báo bạn.', 'biVay', [['dung', 'Dừng, báo tôi'], ['danh', 'Đánh nếu dự đoán thắng']], 'Bị vây khốn thì game không cho bỏ chạy. Đánh nếu dự đoán thắng: chỉ tốc chiến khi game dự đoán thắng; thua thì vẫn dừng báo bạn.')));
        b.append(nhom('🎲 Sự kiện và lựa chọn',
          one('Biến cố giữa đường', 'Mặc định: chọn đường ít hại.', 'gapBienCo', [['an_toan', 'Chọn đường ít hại'], ['dung', 'Dừng, hỏi tôi']], 'Có lựa chọn rút lui không giao chiến, không mất đồ thì chọn; nếu mọi lựa chọn đều là giao chiến thì chọn trận nhẹ nhất trong màu cho phép; kết quả chưa rõ thì dừng hỏi bạn.'),
          kem(batTat('Tự chọn lựa chọn may rủi', () => !!CFG.tm.mayRui, (v) => { CFG.tm.mayRui = v; }, 'Lựa chọn có kiểm tra thành / bại (vd "phó mặc vận may"): mod tính tỉ lệ thành bằng công thức của game. Từ ngưỡng trở lên thì tự chọn, thấp hơn hoặc không tính được thì dừng hỏi. Không áp cho lựa chọn có trận, tốn đồ, cần xác nhận.'), 'Mặc định: Bật.'),
          kem(hang('Ngưỡng tỉ lệ thành (%)', 'Chỉ tính phần thành trọn vẹn, không cộng phần "một phần".', soO(() => CFG.tm.nguongMay, (v) => { CFG.tm.nguongMay = v; }, 1, 100)), 'Mặc định 70 (mốc "dễ" của game).')));
        b.append(nhom('🩹 Thương tích và khi nào dừng',
          one('Bị thương thì ăn đan', 'Mặc định: rẻ nhất mà chữa đủ (như nút Chữa của game).', 'anDan', [['nho', 'Rẻ nhất đủ chữa'], ['lon', 'Mạnh nhất']], 'Bị thương thì tự ăn đan chữa thương dùng được trong túi rồi chạy tiếp (bỏ đan quá yếu với cảnh giới). Hết đan: xem Túi đồ → 💊.'),
          bt('Hết đan mà còn thương thì dừng', 'Mặc định: Bật.', 'dungThuong', 'Tắt thì mod vẫn chạy khi đang mang thương (rủi ro hơn).', true),
          bt('Khí vận bị trừ thì dừng', 'Mặc định: Bật.', 'dungKhiVan', 'Khí vận giảm (vd ra tay với linh thú hiền) thì dừng để bạn xem.', true),
          bt('Đủ tu vi đột phá cảnh giới lớn thì dừng', 'Mặc định: Tắt.', 'dungDotPha', 'Bật: đủ tu vi đột phá đại cảnh giới thì dừng để bạn lo đột phá.', false),
          bt('Túi đầy thì dừng', 'Mặc định: Tắt (game vẫn nhận đồ, mod nhắc 1 lần).', 'dungTuiDay', 'Túi đầy game vẫn nhận đồ, để riêng chờ xếp lại.', false),
          kem(hang('Dừng khi thọ còn dưới (năm)', 'Thọ còn ít thì dừng để lo đột phá hoặc tìm đan tăng thọ.', soO(() => CFG.san.thoMin, (v) => { CFG.san.thoMin = v; }, 0, 500)), 'Mặc định 20.'),
          kem(hang('Dừng khi đủ linh thạch', '0 = không dừng.', soO(() => CFG.san.dungLT || 0, (v) => { CFG.san.dungLT = v; }, 0, 1e9)), 'Mặc định 0 (tắt).')));
        { const sm = safe(() => (typeof ctx.run.flags.mon_phai === 'string' ? ctx.run.flags.mon_phai : null), null); const p = sm ? maRui(ctx, sm) : null; const ma = safe(() => maTrenNguoi(ctx), []) || [];
          b.append(nhom('☯ Ma đạo',
            kem(batTat('Dùng đồ ma đạo (ma khí)', () => !!CFG.choMa, (v) => { CFG.choMa = v; KM_TD.k = ''; }, MA_TIP), 'Mặc định: Tắt. Đang ở tông ma đạo thì tự coi như Bật. Áp cho cả Tự xếp kinh mạch.'),
            el('div', S.sub, (ma.length ? 'Đồ ma đang gắn kinh mạch: ' + ma.map((id) => itemName(ctx, id)).join(', ') + '. ' : 'Không có đồ ma gắn trong kinh mạch. ') + (sm ? 'Nếu về sơn môn bây giờ, tỉ lệ bị nhìn thấu: ' + (p === null ? 'chưa đọc được' : Math.round(p * 100) + '%') + (p > 0 ? ' (bị lộ là bị trục xuất; Tự tông vụ sẽ dừng trước khi về).' : '.') : 'Chưa có sơn môn.')))); }
        b.append(fold('td_luatnc', '⚙ Nâng cao', 'Sau khi thắng · máu · may rủi dẫn tới trận', (c2) => c2.append(
          one('Thắng tu sĩ: xử trí kẻ bại', 'Mặc định: Tha mạng.', 'xuTri', [['hoi', 'Hỏi tôi'], ['tha', 'Tha mạng'], ['ket_lieu', 'Kết liễu'], ['phe', 'Phế tu vi'], ['suu_hon', 'Sưu hồn']], 'Chọn sẵn một cách thì mod làm hộ; nếu game báo cách đó kéo theo hậu quả (thế lực của hắn kết thù…) hoặc chưa cho dùng thì mod vẫn dừng hỏi. Kết liễu nghiêng về sát; Tha mạng nghiêng về từ bi; Phế tu vi để hắn sống kiếp phàm nhân; Sưu hồn cần cảnh giới bạn đủ cao.'),
          one('Địch mang thương bỏ chạy', 'Mặc định: buông tha.', 'dichChay', [['tha', 'Buông tha'], ['duoi', 'Đuổi theo']], 'Đuổi theo tốn thêm thời gian, có thể đuổi kịp và đánh tiếp hoặc mất dấu.'),
          kem(hang('Rút lui khi máu dự đoán dưới (%)', 'Game dự đoán thắng nhưng máu thấp nhất trong trận tụt dưới mức này thì mod rút lui. 0 = game dự đoán thắng là đánh.', soO(() => CFG.san.mauMin ?? 0, (v) => { CFG.san.mauMin = v; }, 0, 90)), 'Mặc định 0 (tắt).'),
          kem(batTat('May rủi dẫn tới trận: thắng được thì đánh luôn', () => !!CFG.tm.mayDanh, (v) => { CFG.tm.mayDanh = v; }, 'Lựa chọn may rủi mod vừa tự chọn mà dẫn tới trận: game dự đoán thắng thì đánh tới cùng, không bỏ chạy (kể cả khi máu dự đoán thấp). Dự đoán thua thì bỏ chạy như thường.'), 'Mặc định: Bật.'))));
        const bq = Object.entries(CFG.san.boQua || {});
        b.append(nhom('🚫 Không đánh (' + bq.length + ')', bq.length ? chonNut(bq.map(([id, ten]) => [id, '✕ ' + ten]), () => false, (id) => { delete CFG.san.boQua[id]; saveCfg(); act('đánh lại ' + id); again(); }) : null,
          el('div', S.sub, bq.length ? 'Chạm vào tên để cho mod đánh lại con đó.' : 'Chưa có con nào. Ở mục Tự săn, bấm "Không đánh" cạnh con yêu thú để mod luôn bỏ qua nó.')));
      }, false, 'Trận đấu, sự kiện, khi nào dừng, ma đạo: chung cho mọi chế độ'));
      // ── Chọn lại tư chất ──
      a.append(section('td_rr', '🎲 Luân Hồi: chọn lại tư chất', (b) => {
        const r = ctx.run; const young = rrYoung(r);
        if (RR.vua && !RR.busy && !RR.found) { const v0 = card('✓ Đã vào kiếp mới', RR.vua.d + ' · sau ' + RR.vua.n + ' lần thử', 'xanh'); v0.style.background = 'rgba(61,138,74,.12)'; v0.append(row(btn('Ẩn', () => { RR.vua = null; again(); }, 'nut-nho'))); b.append(v0); }
        if (!RR.found && !RR.busy) b.append(giaiThich('① Vào kiếp mới, chưa đi hay làm gì · ② chọn linh căn, hệ, thể chất bên dưới · ③ bấm CHẠY ROLL. Thử bao nhiêu lần cũng không tốn gì, vào kiếp thì kiếp chỉ +1.'));
        if (RR.found && !RR.busy && !(CFG.reroll.tuVao !== false && young && r)) { const tcd0 = safe(() => ctx.content.theChat.get(RR.found.nv.theChat), null);
          const ok = card('✓ Đã roll được tư chất đúng yêu cầu', (RR.found.def?.ten || '') + ' · hệ ' + (RR.found.nv.linhCan?.he || []).map((h) => HE_TEN[h] || h).join('–') + ' · ' + (tcd0?.ten || RR.found.nv.theChat) + ' (sau ' + RR.tried + ' lần)', 'xanh');
          ok.style.background = 'rgba(61,138,74,.12)'; ok.style.border = '1.5px solid ' + MUC.xanh; ok.style.borderLeftWidth = '5px'; ok.style.cursor = 'pointer'; ok.onclick = (e) => { if (e.target.closest && e.target.closest('button')) return; rerollApply(false); };
          ok.append(row(btn('▶ Vào kiếp này', () => rerollApply(), 'nut-chinh'), btn('🎲 Roll tiếp', () => { RR.found = null; rerollFind(ctx, () => again()); }, 'nut-phu'))); b.append(ok); }
        if (young) { const big = btn(RR.busy ? '⏳ ĐANG ROLL… ' + RR.tried : '🎲 CHẠY ROLL', () => { if (RR.busy) { RR.stop = true; return; } rerollFind(ctx, () => again()); }, 'nut-chinh'); big.style.cssText += ';width:100%;min-height:48px;' + F(17); b.append(big);
          b.append(batTat('Đạt yêu cầu thì tự vào kiếp', () => CFG.reroll.tuVao !== false, (v) => { CFG.reroll.tuVao = v; }, 'Bật (mặc định): roll ra đúng tư chất là mod vào kiếp mới luôn, không hỏi lại (giống Trợ Lý). Tắt: hiện khung xanh, bạn tự bấm Vào kiếp hoặc Roll tiếp. Màn đầu game thì luôn chờ bạn vào game trước.', again)); }
        if (!young) b.append(lock(r && r.tran ? 'Đang trong trận: không roll được' : 'Kiếp này không roll được nữa', r && r.tran ? 'đánh xong trận rồi xem lại' : 'nhân vật đã làm việc (đi đường, bế quan, sự kiện…) nên thời gian đã trôi. Sang kiếp mới, vào kiếp xong chưa làm gì thì roll ngay'));
        if (!r) b.append(nhom('Kiếp mới (chưa vào kiếp)', el('div', S.sub, 'Bạn đang ở màn đầu. Chọn độ khó, giới tính rồi roll; đạt thì bấm "Vào kiếp này" là vào ngay, mod mở kiếp bằng đúng hàm Kiếp mới của game.'),
          hang('Độ khó', 'Tên độ khó lấy từ game: Thuận Thiên (dễ), Trung Đạo (thường), Nghịch Thiên (khó).', chonNut([['easy', 'Thuận Thiên'], ['normal', 'Trung Đạo'], ['hardcore', 'Nghịch Thiên']], (v) => (CFG.reroll.doKho || 'normal') === v, (v) => { CFG.reroll.doKho = v; RR.mau = null; saveCfg(); })),
          hang('Giới tính', null, chonNut([['nam', 'Nam'], ['nu', 'Nữ']], (v) => (CFG.reroll.gioiTinh || 'nam') === v, (v) => { CFG.reroll.gioiTinh = v; saveCfg(); }))));
        if (!r) safe(() => { const m = TT.state().meta || {}; const mk = ctx.content.moKhoa; const ten = (id) => safe(() => mk.get(id).ten, null) || id;   // 4.4: roll đã tính theo Mở Khóa / Thiên Mệnh / Lộ phí đang đặt trong game (mod không tự tiêu điểm)
          const tm = m.thienMenh || {}; const tmK = { nuoc: 'nước', xuatThan: 'xuất thân', he: 'hệ', spiritRoot: 'linh căn', constitution: 'thể chất' }; const tmL = Object.keys(tm).filter((k) => tm[k] !== undefined).map((k) => tmK[k] || k);
          const lp = (m.repeatFare || []).map(ten); const lpNay = (m.nextLifeGoods || []).map(ten);
          b.append(nhom('Bến Vong Xuyên (đặt trong game)', el('div', S.txt, '🪙 Điểm luân hồi: ' + num(m.diemLuanHoi || 0) + ' · đã mở ' + Object.keys(m.moKhoa || {}).length + ' mục Mở Khóa'),
            el('div', S.txt, '🌟 Thiên Mệnh: ' + (tmL.length ? 'đã chọn ' + tmL.join(', ') : 'chưa chọn')), el('div', S.txt, '🎒 Lộ phí kiếp tới: ' + (lpNay.length ? lpNay.join(', ') : 'chưa mua') + (lp.length ? ' · tự mua lại mỗi kiếp: ' + lp.join(', ') : '')),
            el('div', S.sub, 'Roll đã tính theo đúng các mục trên. Muốn đổi thì mua / chọn ở màn Bến Vong Xuyên của game trước rồi roll. Mod chỉ đọc, không tự tiêu điểm luân hồi.'))); });
        const R0 = CFG.reroll; const LC = lcList(ctx); const TC = [...ctx.content.theChat.values()].filter((x) => Number(x.ti_le) > 0).sort((p, q) => (q.ti_le - p.ti_le) || p.ten.localeCompare(q.ten, 'vi')); const tcSum = TC.reduce((t, x) => t + Number(x.ti_le), 0) || 1;
        const fp = (p) => (p * 100 < 10 ? (p * 100).toFixed(1).replace('.', ',') : Math.round(p * 100)) + '%';
        const ML = RR.mau && RR.mau.list.length ? RR.mau.list : null;
        const pc = (f) => { if (!ML) return ''; const n = ML.filter(f).length; const p = n / ML.length * 100; return ' · ' + (n === 0 ? '<0,3%' : (p < 1 ? p.toFixed(1) : Math.round(p)) + '%'); };
        const togg = (arr, v) => { const i = arr.indexOf(v); if (i >= 0) arr.splice(i, 1); else arr.push(v); saveCfg(); safe(rate); };
        const rateBox = el('div', S.txt + ';font-weight:700');
        const rate = () => { if (!ML) { rateBox.textContent = ''; return; } const n = ML.filter((x) => rrMatch(x)).length; const p = n / ML.length;
          rateBox.textContent = '≈ ' + (n ? (p * 100 < 1 ? (p * 100).toFixed(1) : Math.round(p * 100)) + '% kiếp đạt yêu cầu → trung bình ~' + num(Math.ceil(1 / p)) + ' lần thử' : 'Chưa thấy kiếp nào đạt trong ' + ML.length + ' lần thử mẫu: yêu cầu rất hiếm, nên nới bớt.'); };
        const xoa = (k) => btn('Bỏ chọn', () => { R0[k] = []; saveCfg(); again(); }, 'nut-phu');
        b.append(nhom('Linh căn (chọn một hay nhiều)', chonNut(LC.map((x) => [x.id.slice(9), x.ten + ' ×' + x.toc_do + pc((m) => m.linhCan?.pham === x.id.slice(9))]), (v) => R0.pham.includes(v), (v) => togg(R0.pham, v)),
          el('div', S.sub, (R0.pham.length ? 'Đạt khi ra một trong các phẩm đã chọn.' : 'Chưa chọn: phẩm nào cũng được.') + ' ×số là tốc độ tu luyện theo game.'), R0.pham.length ? row(xoa('pham')) : null));
        b.append(nhom('Hệ linh căn', chonNut(Object.entries(HE_TEN).map(([k, t]) => [k, t + pc((m) => (m.linhCan?.he || []).includes(k))]), (v) => R0.he.includes(v), (v) => togg(R0.he, v)),
          hang('Cách xét hệ', 'Có ít nhất 1: linh căn chứa ít nhất một hệ đã chọn. Có đủ: chứa tất cả các hệ đã chọn (có thể thêm hệ khác). Chỉ gồm: mọi hệ của linh căn đều nằm trong các hệ đã chọn.',
            chonNut([['co', 'Có ít nhất 1'], ['du', 'Có đủ'], ['chi', 'Chỉ gồm']], (v) => R0.heMode === v, (v) => { R0.heMode = v; saveCfg(); safe(rate); })), R0.he.length ? row(xoa('he')) : el('div', S.sub, 'Chưa chọn: hệ nào cũng được.')));
        b.append(nhom('Thể chất (chọn một hay nhiều)', chonNut(TC.map((x) => [x.id, x.ten + ' ' + fp(x.ti_le / tcSum) + (ML ? ' (thử' + pc((m) => m.theChat === x.id).replace(' ·', '') + ')' : '')]), (v) => R0.tc.includes(v), (v) => togg(R0.tc, v)),
          hang('Tỉ lệ gốc', 'Số % cạnh tên là tỉ lệ gốc tính từ trọng số ti_le trong dữ liệu thể chất của game (' + TC.map((x) => x.ten + ' ' + x.ti_le).join(', ') + '; tổng ' + tcSum + '). Khi tạo kiếp, xuất thân làm lệch tỉ lệ một số thể chất (ti_le_xuat_than), nên bấm Ước tính tỉ lệ để xem số (thử) gần thực tế hơn.', null),
          R0.tc.length ? row(xoa('tc')) : el('div', S.sub, 'Chưa chọn: thể chất nào cũng được. Chạm tên để chọn, chạm lần nữa để bỏ.')));
        { const f0 = fn('character/character', 'tocDoTuLuyen'); const tds = ML ? ML.map((x) => rrTv(x)).filter((v) => typeof v === 'number').sort((p, q) => p - q) : []; const chuaNoi = ML ? ML.filter((x) => x.tvn && !x.tvn.noi).length : 0;
          const phanVi = tds.length ? 'Mẫu ' + tds.length + ' kiếp (tu vi/năm): thấp nhất ' + num(tds[0], 1) + ' · giữa ' + num(tds[Math.floor(tds.length / 2)], 1) + ' · top 10% từ ' + num(tds[Math.floor(tds.length * 0.9)], 1) + ' · cao nhất ' + num(tds[tds.length - 1], 1) + '.' : 'Bấm Ước tính tỉ lệ để xem tốc độ tu luyện thường gặp.';
          b.append(nhom('Tu luyện (tu vi/năm)', f0 ? hang('Tối thiểu (tu vi/năm)', 'Tu vi/năm lúc vừa vào kiếp, coi linh khí và phòng trọ nơi ở đều ×1: gốc 5 × tốc độ sau nén (linh căn, ngộ tính, thể chất… như bảng giải thích của game). Số trên bảng Nhân vật còn nhân thêm hệ số nơi đang đứng. Đạt khi ≥ số này. 0 hoặc để trống: không xét.', soO(() => Number(R0.tuMin) || 0, (v) => { R0.tuMin = v; safe(rate); }, 0, 10000, 0.1)) : el('div', S.sub, 'Bản game này thiếu hàm tốc độ tu luyện, mục này tạm tắt.'), el('div', S.sub, phanVi))); }
        { const tms = ML ? ML.map((x) => x.tm).filter(Boolean) : []; const coTm = tms.filter((t) => t.co); const biet = coTm.filter((t) => t.ma !== null || t.phai);
          const tenThay = [...new Set(coTm.map((t) => t.ten).filter(Boolean))].sort((p, q) => p.localeCompare(q, 'vi'));
          const g0 = nhom('Tông môn khởi đầu', hang('Điều kiện', 'Tông môn nhân vật thuộc về ngay lúc vào kiếp (do xuất thân, vd đệ tử ngoại môn). Không xét: tông nào hay không có tông đều được.', chonNut([['', 'Không xét'], ['co', 'Phải có'], ['khong', 'Phải không có']], (v) => (R0.tmCo || '') === v, (v) => { R0.tmCo = v; saveCfg(); again(); })));
          if (R0.tmCo === 'co') { g0.append(hang('Chính / ma', 'Phe của tông khởi đầu theo dữ liệu thế lực của game.', chonNut([['', 'Bất kỳ'], ['chinh', 'Chính đạo'], ['ma', 'Ma đạo']], (v) => (R0.tmPhe || '') === v, (v) => { R0.tmPhe = v; saveCfg(); safe(rate); })));
            R0.tmPhai = R0.tmPhai || []; g0.append(nhom('Phái của tông (chọn một hay nhiều)', chonNut(Object.entries(RR_PHAI).map(([k, t]) => [k, t + pc((m) => m.tm && m.tm.phai === k)]), (v) => R0.tmPhai.includes(v), (v) => togg(R0.tmPhai, v))));
            if (tenThay.length) { R0.tmTen = R0.tmTen || []; g0.append(nhom('Tên tông (từ mẫu ước tính)', chonNut(tenThay.map((t) => [t, t + pc((m) => m.tm && m.tm.ten === t)]), (v) => R0.tmTen.includes(v), (v) => togg(R0.tmTen, v)))); } }
          g0.append(el('div', S.sub, !ML ? 'Bấm Ước tính tỉ lệ để xem bao nhiêu kiếp có tông lúc vào và tông nào.' : 'Mẫu ' + tms.length + ' kiếp: ' + coTm.length + ' có tông lúc vào' + (coTm.length ? ', đọc được chính/ma hoặc phái ở ' + biet.length + '.' + (biet.length < coTm.length ? ' Kiếp thử khác bản đồ với kiếp đang chơi thì mod không đọc được tên, phái, chính/ma của tông: điều kiện phái / phe khi đó sẽ không đạt.' : '') : '.')));
          b.append(g0); }
        const est = btn(RR.mauBusy ? '⏳ Đang ước tính… ' + (RR.mau?.done || 0) + '/300' : (ML ? '📊 Ước tính lại tỉ lệ' : '📊 Ước tính tỉ lệ (thử mẫu 300 kiếp)'), () => { if (!RR.mauBusy) rerollSample(ctx, () => { if (!RR.mauBusy) again(); else est.textContent = '⏳ Đang ước tính… ' + (RR.mau?.done || 0) + '/300'; }); }, 'nut-phu');
        b.append(nhom('Tỉ lệ', row(est), rateBox, el('div', S.sub, 'Tỉ lệ tính bằng cách tạo thử kiếp thật bằng hàm của game (trên bản sao) theo độ khó, giới tính hiện tại; số % là ước lượng từ mẫu, không phải số cố định.')));
        rate();
        b.append(nhom('Thử', hang('Thử tối đa (lần)', 'Thử đủ số lần này mà chưa đạt thì dừng để bạn nới yêu cầu.', soO(() => R0.toiDa, (v) => { R0.toiDa = v; }, 1, 5000))));
        const res = el('div', 'display:grid;gap:4px'); const draw = () => { res.replaceChildren();
          res.append(el('div', S.sub, 'Lượt này: ' + RR.tried + ' lần · Tổng đã thử: ' + num(R0.tong) + ' lần'));
          if (RR.busy) res.append(el('div', S.txt, '⏳ Đang thử… ' + RR.tried + ' lần'), row(btn('Dừng thử', () => { RR.stop = true; }, 'nut-phu')));
          else if (RR.found) { const tcd = safe(() => ctx.content.theChat.get(RR.found.nv.theChat), null);
            res.append(card('✓ Tìm được sau ' + RR.tried + ' lần', 'Linh căn: ' + (RR.found.def?.ten || '') + ' (tu luyện ×' + (RR.found.def?.toc_do ?? '?') + ') · hệ ' + (RR.found.nv.linhCan?.he || []).map((h) => HE_TEN[h] || h).join('–') + '\nThể chất: ' + (tcd?.ten || RR.found.nv.theChat) + (tcd?.mo_ta ? ' · ' + tcd.mo_ta : '') + '\nXuất thân: ' + (safe(() => ctx.content.origins.get('origin.' + RR.found.nv.xuatThan)?.ten, null) || RR.found.nv.xuatThan || '?'), 'xanh', btn(runNow() ? 'Bắt đầu kiếp này' : 'Vào kiếp này', () => rerollApply(), 'nut-chinh'), null, 'Bấm Bắt đầu: game hỏi xác nhận, đồng ý thì kiếp hiện tại được thay bằng kiếp mới với tư chất này.')); }
          else if (RR.tried) { const cd = card('Chưa đạt sau ' + RR.tried + ' lần', 'Yêu cầu khó quá. Bấm Nới yêu cầu: mod tự thêm linh căn kế dưới (hoặc nới hệ, bỏ thể chất) rồi chạy tiếp. Hoặc tăng Thử tối đa.' + (RR.noi ? '\nVừa nới: ' + RR.noi + '.' : ''), 'vang');
            if (young) cd.append(row(btn('↘ Nới yêu cầu và roll tiếp', () => { const t = rrNoi(ctx); RR.noi = t; if (!t) { toast('Đã nới hết mức, hãy tăng Thử tối đa.'); return; } act('nới roll: ' + t); rerollFind(ctx, () => again()); }, 'nut-chinh'))); res.append(cd); }
          if (RR.log.length) { res.append(nhomT('Nhật ký thử (' + RR.log.length + ' lần gần nhất)'), row(btn('Xoá nhật ký', () => { RR.log = []; safe(draw); }, 'nut-phu')));
            for (const x of RR.log.slice(0, 25)) res.append(el('div', S.txt + ';border-bottom:1px dotted var(--vien-hud);padding:2px 0' + (x.ok ? ';color:' + MUC.xanh + ';font-weight:700' : ''), '#' + x.n + ' · ' + x.t + (x.ok ? ' ✓' : ''))); }
        };
        b.append(res); draw();
      }, false, 'Linh căn, hệ, thể chất mong muốn'));
    },
    /*@HET v_td*/
    /*@KHOI v_hop v1*/
    hop(a, ctx, again) {
      const L = notiList(); const nam = ctx.run.nam;
      if (CFG.haCap) { const ten = (NLOAI.find((y) => y[0] === CFG.haCap) || [0, CFG.haCap])[1]; const c = el('div', S.card + ';border-left:4px solid ' + NMAU.vang);
        c.append(el('div', S.txt, 'Đạo hữu bỏ qua "' + ten + '" 3 lần liền, Mèo đã hạ xuống Vàng (không lên dấu ! nữa).'));
        const r = row(btn('Hoàn tác', () => { CFG.baoLoai = Object.assign({}, CFG.baoLoai, { [CFG.haCap]: 'do' }); CFG.haCap = null; saveCfg(); again(); }, 'nut-nho'), btn('Được', () => { CFG.haCap = null; saveCfg(); again(); }, 'nut-nho')); r.style.justifyContent = 'flex-end'; c.append(r); a.append(c); }
      const all0 = L.filter((x) => notiShow0(x)); const act0 = all0.filter((x) => notiShow(x)); const gan = (ds) => { const ty = (x) => (x.slot ? safe(() => travelY(ctx, x.slot), null) : null); const m = ds.map((x, i) => ({ x, i, y: ty(x) })); m.sort((p, q) => ((p.y ?? -1) - (q.y ?? -1)) || (p.i - q.i)); return m.map((o) => o.x); };   // 4.4.3: tin có chỗ thì gần lên trước
      const tc = gan(act0.filter((x) => x.loai === 'thecuc')); const red = gan(act0.filter((x) => x.lv === 'do' && x.loai !== 'thecuc')); const yel = gan(act0.filter((x) => x.lv === 'vang' && x.loai !== 'thecuc')); const lo = L.filter((x) => x.lo && !x.bo && notiShow({ ...x, lo: false, bo: false })).slice(0, 10);
      const openAt = (o) => () => { act('mở ' + o.join('/')); for (const l of [...LIVE]) safe(() => l.open && l.open(o[0], o[1])); };
      // hàng tick loại tin: chỉ hiện loại đang có tin hoặc đang bị bỏ tick
      { const an = CFG.hopAn || {}; const dem = (k) => all0.filter((x) => chipOf(x.loai) === k).length; const hang = el('div', 'display:flex;flex-wrap:wrap;gap:5px');
        for (const [k, ten] of HOP_CHIP) { const n = dem(k); if (!n && !an[k]) continue; const bat = !an[k];
          const b = btn((bat ? '✓ ' : '') + ten + (n ? ' ' + n : ''), () => { CFG.hopAn = Object.assign({}, CFG.hopAn, { [k]: bat }); if (!bat) delete CFG.hopAn[k]; saveCfg(); notiPaint(); again(); }, 'nut-nho');
          b.style.cssText += ';min-height:28px;padding:2px 9px;border-radius:14px;' + F(12) + (bat ? ';border-color:var(--chu-do,#7a1f1a);color:var(--chu-do,#7a1f1a);font-weight:700' : ';opacity:.6;text-decoration:line-through'); hang.append(b); }
        if (hang.children.length) a.append(hang); }
      const tin = (x, mau) => { const c = el('div', S.card + ';border-left:4px solid ' + mau + (x.lo ? ';opacity:.55' : '') + (x.gon ? ';padding-top:6px;padding-bottom:6px' : '')); const t = el('div', 'font-weight:700;color:var(--muc);display:flex;gap:6px;align-items:center;' + F(13));
        { const idM = x.mon || (CFG.watch || []).find((id) => { const tn = itemName(ctx, id); return tn && String(x.t || '').startsWith(tn); }); const icM = idM && safe(() => icon(idM, x.gon ? 22 : 28), null); if (icM) { icM.style.flex = '0 0 auto'; t.append(icM); } }
        if (!x.seen && !x.lo) t.append(el('span', 'flex:0 0 auto;background:#c0221a;color:#fff;border-radius:3px;padding:0 4px;' + F(10.5), 'MỚI')); t.append(el('span', 'flex:1;min-width:0', x.t + (x.gon && x.het ? ' · ' + conNua(x.het, nam, 'hết') : '')));
        const gb = btn(x.gon ? '+' : '−', () => { x.gon = !x.gon; notiSave(); again(); }, 'nut-nho'); gb.style.cssText += ';flex:0 0 auto;min-height:26px;min-width:30px;padding:0 6px;font-weight:700'; gb.title = x.gon ? 'Mở ra' : 'Thu gọn'; t.append(gb); c.append(t);
        if (x.gon) return c;
        if (x.s) c.append(el('div', S.txt + ';white-space:pre-line', x.s)); if (x.slot && !x.lo && typeof x.het === 'number') safe(() => { const d = dongTruyenTong(ctx, x.slot, x.het); if (d) c.append(d); }); if (x.lo) c.append(el('div', S.sub, 'Đã qua' + (x.het ? ' (năm ' + Math.floor(x.het) + ')' : '') + ' mà chưa kịp xem.'));
        const bs = [];
        if (!x.lo) bs.push(btn('Bỏ qua', () => { x.bo = true; x.seen = true; boQuaDem(x.loai); notiSave(); notiPaint(); again(); }, 'nut-nho'));
        if (Array.isArray(x.noi) && x.noi.length > 1 && !x.lo) { for (const p0 of x.noi.slice(0, 3)) { const g = goBtn(ctx, p0.slot); if (g) { g.textContent = '📍 ' + placeName(ctx, p0.slot); bs.push(g); } } }
        else if (x.slot && !x.lo) { const g = goBtn(ctx, x.slot); if (g) bs.push(g); }
        if (x.open && !x.slot && !x.lo) bs.push(btn('Mở ' + ((GROUPS.find((g) => g.k === x.open[0])?.items || []).find((i) => i.k === x.open[1])?.ten || 'mục'), openAt(x.open), 'nut-nho'));
        if (bs.length) { const r = row(...bs); r.style.justifyContent = 'flex-end'; r.style.flexWrap = 'wrap'; c.append(r); } return c; };
      const head = (t, n, ...extra) => { const h = el('div', 'display:flex;align-items:center;gap:6px;margin-top:2px'); h.append(el('span', 'flex:1;font-weight:700;color:var(--muc-nhat);' + F(12.5), t + ' · ' + n)); for (const e of extra) if (e) h.append(e); return h; };
      const gonHet = (ds) => { const tatGon = ds.every((x) => x.gon); return btn(tatGon ? 'Mở hết' : 'Thu gọn hết', () => { for (const x of ds) x.gon = !tatGon; notiSave(); again(); }, 'nut-nho'); };
      if (!red.length && !yel.length && !lo.length && !tc.length) { a.append(card('Chưa có tin nào', 'Có tin quan trọng thì nút mèo hiện dấu ! đỏ.' + (Object.keys(CFG.hopAn || {}).length ? ' Một số loại tin đang bị bỏ tick ở trên.' : ''), 'xanh')); }
      if (red.length) { a.append(head('🔴 Quan trọng', red.length, red.length > 1 ? gonHet(red) : null, btn('Đã xem hết', () => { for (const x of L) x.seen = true; notiSave(); notiPaint(); again(); }, 'nut-nho'))); for (const x of red) a.append(tin(x, NMAU.do)); }
      if (yel.length) { if (CFG.bao === 'tat_ca') { a.append(head('🟡 Nên biết', yel.length, yel.length > 1 ? gonHet(yel) : null)); for (const x of yel) a.append(tin(x, NMAU.vang)); }
        else a.append(fold('hop_vang', '🟡 Nên biết (' + yel.length + ')', 'Tin nhỏ, không gấp · chạm để xem', (b) => { for (const x of yel) b.append(tin(x, NMAU.vang)); })); }
      if (tc.length) a.append(fold('hop_tc', '🌐 Thế cục (' + tc.length + ')', 'Đại bỉ, đấu giá, tông môn tuyển đồ… gần lên trước', (b) => { const mo = !!CFG.tcMo; for (const x of mo ? tc : tc.slice(0, 8)) b.append(tin(x, x.lv === 'do' ? NMAU.do : NMAU.vang)); if (tc.length > 8) b.append(row(btn(mo ? 'Thu gọn ▴' : 'Xem thêm ' + (tc.length - 8) + ' (xa hơn) ▾', () => { CFG.tcMo = !mo; saveCfg(); again(); }, 'nut-nho'))); }));   // 4.4.3: 8 nơi gần nhất
      if (HOP_KK) a.append(el('div', S.sub, '⛔ ' + HOP_KK + ' hẹn không kịp tới (kể cả truyền tống) đã ẩn.'));
      if (lo.length) { a.append(head('⚪ Đã qua', lo.length, btn('Dọn', () => { NOTI = L.filter((x) => !x.lo); notiSave(); notiPaint(); again(); }, 'nut-nho'))); for (const x of lo) a.append(tin(x, NMAU.lo)); }
      const bo = L.filter((x) => x.bo).length; if (bo) a.append(row(btn('Hiện lại ' + bo + ' tin đã bỏ qua', () => { for (const x of L) x.bo = false; notiSave(); notiPaint(); again(); }, 'nut-nho')));
      setTimeout(() => { let ch = false; for (const x of L) if (!x.seen && notiShow(x)) { x.seen = true; ch = true; } if (ch) { notiSave(); notiPaint(); } }, 50);
    },
    /*@HET v_hop*/
    /*@KHOI v_nk v1*/
    nk(a, ctx, again) {
      a.append(section('td_nk', '📜 Nhật ký săn', (b) => {
        for (const md of ['san', 'tong', 'cd']) if ((AUTO.stM || {})[md]) { b.append(el('div', 'font-weight:700;margin-top:4px;' + F(13), '📊 ' + TEN_MODE[md])); b.append(statBox(ctx, true, md)); }
        if (AUTO.stM || AUTO.log.length) b.append(row(btn('🗑 Xoá nhật ký và bộ đếm', () => { AUTO.log = []; AUTO.stM = {}; AUTO.st = null; if (AUTO.on) { AUTO.st = AUTO.stM[AUTO.mode || 'san'] = newStat(); AUTO.st.lan = 1; } act('xoá nhật ký săn'); again(); }, 'nut-phu')));
        if (!AUTO.log.length) { b.append(el('div', S.sub, 'Chưa săn con nào. Bấm Chạy tự săn để bắt đầu.')); return; }
        for (const x of AUTO.log) b.append(el('div', S.txt + ';border-bottom:1px dotted var(--vien-hud);padding:3px 0', 'năm ' + Math.floor(x.nam) + ' · ' + x.t));
      }, false, AUTO.log.length ? AUTO.log.length + ' dòng · bộ đếm' : 'Chưa săn con nào'));
    },
    /*@HET v_nk*/
    /*@KHOI v_gd v1*/
    gd(a) {
      const opt = (label, key, opts, tip, after) => hang(label, tip, chonNut(opts, (v) => String(CFG[key]) === String(v), (v) => { CFG[key] = v; if (key === 'size' || key === 'boCuc') CFG.tuThietBi = false; saveCfg(); act('giao diện ' + key + '=' + v); if (after) safe(after); else rebuildAll(); }));
      a.append(el('div', S.sub, 'Chỉnh cho vừa mắt và vừa tay. Thay đổi hiện ngay, lưu riêng trên máy này.'),
        nhom('Biểu tượng',
          opt('Biểu tượng nhóm', 'bieuTuong', [['theo', 'Theo game'], ['tm', 'Thủy mặc'], ['han', 'Chữ Hán']], 'Theo game (mặc định): đọc mục Biểu tượng trong Cấu hình của game. Game để "Ấn" thì mod dùng thủy mặc, để "Chữ Hán" thì mod dùng chữ Hán trong con dấu: 修 Tu luyện · 動 Tự động · 尋 Tìm đồ · 塵 Hồng Trần · 雜 Thêm.')),
        nhom('Chữ và khung',
          opt('Cỡ chữ', 'coChu', [[0.9, 'Nhỏ hơn'], [1, 'Theo game'], [1.15, 'Lớn hơn']], 'Theo game (mặc định): đúng Cỡ chữ bạn chọn trong Cấu hình của game. Nhỏ hơn / Lớn hơn: chỉnh thêm riêng cho khung mod. Ô gõ chữ luôn giữ cỡ 16 để iPhone không tự phóng to.'),
          opt('Mật độ', 'matDo', [['gon', 'Gọn'], ['thoang', 'Thoáng']], 'Gọn: nhiều thông tin trên một màn. Thoáng: khoảng cách rộng hơn, nút to hơn, dễ bấm.'),
          opt('Nền khung', 'nen', [['dac', 'Giấy đặc'], ['trong', 'Hơi trong']], 'Hơi trong: thấy mờ mờ bản đồ phía sau khung mod.'),
          hang('Tự chọn theo thiết bị', 'Bật (mặc định): mod tự nhận điện thoại / máy tính bảng / máy tính rồi chọn cỡ khung và vị trí 5 nhóm cho hợp (điện thoại: khung nhỏ, nhóm ở dưới; máy tính bảng: khung vừa; máy tính: khung lớn, nhóm bên trái). Chọn tay Cỡ khung hay Vị trí bên dưới thì tự tắt.',
            chonNut([[true, 'Bật'], [false, 'Tắt']], (v) => (CFG.tuThietBi !== false) === v, (v) => { CFG.tuThietBi = v; autoLook(); saveCfg(); rebuildAll(); })),
          opt('Cỡ khung', 'size', [['s', 'Nhỏ'], ['m', 'Vừa'], ['l', 'Lớn']], 'Độ rộng khung: Nhỏ 360, Vừa 430, Lớn 600 điểm ảnh. Màn nhỏ hơn thì khung tự co cho vừa.'),
          opt('Ấn giữ để kéo xếp nhóm, mục', 'giuKeo', [[1, '1 giây'], [3, '3 giây'], [0, 'Tắt']], 'Ấn giữ (ngón tay hoặc chuột) vào tên nhóm ở dưới hay tên mục ở trên đủ thời gian này, khi viền đỏ nét đứt hiện ra thì kéo sang chỗ mới rồi thả tay. Mod nhớ thứ tự trên máy này.'),
          opt('Vị trí 5 nhóm', 'boCuc', [['duoi', 'Ở dưới'], ['trai', 'Bên trái']], 'Ở dưới: hợp cầm điện thoại một tay, ngón cái với tới dễ. Bên trái: hợp màn rộng (máy tính, iPad), nhóm xếp thành cột, nội dung bên phải.')),
        row(btn('Về thứ tự mặc định', () => { CFG.thuTu = {}; saveCfg(); act('thứ tự mặc định'); rebuildAll(); }, 'nut-phu'), btn('Về mặc định', () => { Object.assign(CFG, { bieuTuong: 'theo', mauIcon: 'mau', coChu: 1, matDo: 'gon', nen: 'dac', size: 'm', boCuc: 'duoi' }); saveCfg(); act('giao diện mặc định'); rebuildAll(); }, 'nut-phu')));
    },
    /*@HET v_gd*/
    /*@KHOI v_uh v1*/
    uh(a) {
      if (!CFG.daThamUH) { CFG.daThamUH = true; saveCfg(); }   // đã ghé Cảm ơn: thôi nhắc chén trà
      const say = el('div', S.sub + ';text-align:center;min-height:1.2em');
      // 1. 4.4: thẻ QR gọn (chỉ mã, bên trái) + 2 nút bên phải; nút Lưu ảnh vẫn lưu ảnh đầy đủ có khung ngân hàng
      const the = el('div', 'display:flex;gap:10px;align-items:center;padding:8px 10px;border-radius:12px;background:linear-gradient(160deg,#f6f1d8,#e3f2cf);border:1.5px solid #7aa35a');
      const qr = el('img', 'width:144px;height:auto;flex:0 0 auto;border-radius:8px;border:1px solid #cdb994;cursor:zoom-in;background:#fff'); qr.alt = 'Mã QR Vietcombank mời Mèo Lão Tổ chén trà'; qr.draggable = false; qr.src = QR_THE;   // 4.4.1: QR to, có khung Vietcombank
      const im = new Image(); im.src = QR_THE;   // ảnh đầy đủ để lưu
      qr.onclick = () => { const o = el('div', 'position:fixed;inset:0;z-index:2147482700;background:rgba(0,0,0,.72);display:flex;flex-direction:column;align-items:center;justify-content:center;gap:12px;cursor:zoom-out'); const big = el('img', 'width:min(90vw,440px);height:auto;border-radius:10px;background:#fff'); big.src = QR_THE;
        o.append(big, el('div', 'color:#fff;text-align:center;padding:0 16px;' + F(14), '📸 Chụp màn hình để lưu mã · chạm để đóng')); o.onclick = () => o.remove(); document.body.append(o); act('phóng QR'); };
      const ph = el('div', 'flex:1;min-width:0;display:grid;gap:5px');
      ph.append(el('div', 'font-weight:700;color:var(--chu-do,#7a1f1a);' + F(14), '☕ Trà đạo cùng Mèo Lão Tổ'), el('div', S.sub, 'Quét bằng app ngân hàng · chạm mã để phóng to, chụp màn hình'));
      const luu = btn('💾 Lưu ảnh QR', () => { act('lưu ảnh QR'); const c = document.createElement('canvas'); c.width = im.naturalWidth || 540; c.height = im.naturalHeight || 598;
        safe(() => { c.getContext('2d').drawImage(im, 0, 0); c.toBlob(async (bl) => { if (!bl) { say.textContent = 'Máy không cho lưu, đạo hữu chụp màn hình mã nhé.'; return; }
          // 4.4.1: mở bảng chia sẻ của máy → "Lưu hình ảnh" vào mục Ảnh (trang web không tự lưu thẳng vào Ảnh được)
          try { const f = new File([bl], 'meo-lao-to-qr.png', { type: 'image/png' }); if (navigator.canShare && navigator.canShare({ files: [f] })) { await navigator.share({ files: [f], title: 'QR Mèo Lão Tổ' }); say.textContent = 'Chọn "Lưu hình ảnh" để vào mục Ảnh. Mở app ngân hàng → Quét QR → chọn ảnh.'; return; } } catch (e) { if (e && e.name === 'AbortError') return; }
          const u = URL.createObjectURL(bl); const l = document.createElement('a'); l.href = u; l.download = 'meo-lao-to-qr.png'; document.body.append(l); l.click(); l.remove(); setTimeout(() => URL.revokeObjectURL(u), 4000);
          say.textContent = 'Đã tải ảnh. Hoặc chạm vào mã để phóng to rồi chụp màn hình.'; }, 'image/png'); }); }, 'nut-chinh');
      const chep = btn('📋 Chép số TK', () => { const ok = safe(() => { navigator.clipboard.writeText(STK_MLT.so); return true; }, false);
        say.textContent = ok ? 'Đã chép số tài khoản (' + STK_MLT.bank + '), dán vào app ngân hàng.' : 'Máy không cho chép, đạo hữu quét mã QR nhé.'; act('chép số TK'); }, 'nut-phu');
      for (const b of [luu, chep]) { b.style.minHeight = '40px'; b.style.width = '100%'; }
      ph.append(luu, chep); the.append(qr, ph); a.append(the, say);
      a.append(el('div', S.txt + ';text-align:center', 'Mod là quà tặng đạo hữu, dùng thoải mái. Thấy hợp thì mời Mèo một chén trà, Mèo vá mod chăm hơn 🐱'));
      // 2. 4.4: Bảng Vinh Danh trang trọng
      const vd = el('div', 'margin-top:4px;border-radius:14px;padding:3px;background:linear-gradient(135deg,#b8860b,#f7dc6f,#b8860b,#f3d36b)');
      const vi = el('div', 'border-radius:11px;padding:9px 10px 8px;background:radial-gradient(ellipse at top,#fffaf0,#f6ecd2 70%);display:grid;gap:5px');
      vi.append(el('div', 'text-align:center;font-weight:700;letter-spacing:.5px;color:#7a1f1a;' + F(15), '🏆 BẢNG VINH DANH 🏆'), el('div', 'text-align:center;font-style:italic;color:#8a6b4a;margin-top:-4px;' + F(10.5), 'Đạo hữu hộ đạo · giúp mod sống lâu'));
      const mo = CFG.vdMo === true; const ds = VINH_DANH.length > 3 && !mo ? VINH_DANH.slice(0, 3) : VINH_DANH;   // 4.4.1: chỉ 3 người đầu, còn lại bấm Xem thêm
      for (const [ic, ten, tag, top] of ds) { const r = el('div', 'display:flex;align-items:center;gap:8px;border-radius:9px;' + (top ? 'padding:7px 10px;background:linear-gradient(90deg,#7a1f1a,#a83226);color:#fff4d6;border:1.5px solid #e8b93a;box-shadow:0 2px 8px rgba(122,31,26,.35)' : 'padding:5px 10px;background:#fffdf6;border:1px solid #dcc79c'));
        const t = el('div', 'min-width:0'); t.append(el('div', 'font-weight:700;' + F(top ? 15 : 13.5), ten), el('div', F(10.5) + ';color:' + (top ? '#f7dc6f' : '#8a6b4a'), tag));
        r.append(el('div', 'width:24px;text-align:center;' + F(top ? 21 : 16), ic), t); vi.append(r); }
      if (VINH_DANH.length > 3) { const xt = el('div', 'text-align:center;cursor:pointer;font-weight:700;color:#7a1f1a;' + F(12), mo ? '▴ Thu gọn' : '▾ Xem thêm (' + (VINH_DANH.length - 3) + ')'); xt.onclick = () => { CFG.vdMo = !mo; saveCfg(); rebuildAll(); }; vi.append(xt); }
      vi.append(el('div', 'text-align:center;color:#5a4a3a;' + F(11), 'Mèo cùng tân thủ cảm tạ các đạo hữu 🙏🐱')); vd.append(vi); a.append(vd);
      // 3. tác giả game: 1 dòng + nút (không đặt QR thứ hai để khỏi quét nhầm)
      const gb = btn('❤ Ủng hộ tác giả game', () => { const ok = safe(() => { TT.hud.getState().moHopPhu('ung-ho'); return true; }, false); if (!ok) toast('Mở ở màn đầu game: nút Ủng hộ tác giả.'); else if (WIN) WIN.close(); act('mở ủng hộ game'); }, 'nut-nho');
      const gr = el('div', S.card + ';display:flex;flex-wrap:wrap;gap:8px;align-items:center'); gr.append(el('span', S.txt + ';flex:1 1 12em', 'Hải Quân · Bấc Team làm ra Vạn Kiếp Tu Tiên. Mã QR lấy thẳng từ game.'), gb); a.append(gr);
      // 4. lời cảm ơn (gập) + liên hệ
      a.append(fold('uh_cam_on', '🙏 Cảm ơn', 'Tác giả game, mod tham khảo, các đạo hữu', (b) => {
        for (const t of ['Hải Quân · Bấc Team: làm game và mở cửa cho mod.', 'Minhndt3 (Trợ Lý Vạn Kiếp): ý tưởng tự săn, Luân Hồi, kinh mạch, bản mệnh. Mã viết lại.', 'Thần Thức Online, Tìm Vật Phẩm, Cẩm nang tân thủ, Wiki VKTT.', 'Các đạo hữu nhóm Cộng đồng game Vạn Kiếp Tu Tiên đã góp ý, thử lỗi.'])
          b.append(el('div', S.txt, '· ' + t)); }));
      const b1 = btn('👥 Nhóm Facebook', () => moLink(FB_GROUP, 'nhóm Facebook'), 'nut-nho'); const b2 = btn('💬 Góp ý Discord', () => moLink(DISCORD, 'Discord'), 'nut-nho');
      for (const b of [b1, b2]) { b.style.minHeight = '40px'; b.style.flex = '1 1 0'; } const r3 = row(b1, b2); r3.style.flexWrap = 'nowrap'; a.append(r3);
      a.append(el('div', S.sub + ';text-align:center', 'Mod chạy offline, không thu dữ liệu.'));
    },
    /*@HET v_uh*/
    /*@KHOI v_ct v1*/
    ct(a, ctx, again) {
      safe(() => kyNghe(a, ctx));   // 4.3
      const nv = ctx.run.nhanVat; const tui = nv.tuiDo || {}; const known = new Set(nv.donPhuong || []); const eco = ECO(); const ban = eco.TY_LE_BAN ?? 0.6; const drift = eco.PRICE_DRIFT ?? 0.2;
      const all = [...(ctx.content.donPhuong?.values?.() || [])];
      if (!all.length) { a.append(lock('Chưa đọc được phương chế tạo', 'bản game này không có bảng donPhuong')); return; }
      const q = input('🔍 Tìm theo thành phẩm hoặc nguyên liệu (vd: hồi xuân, chu sa)', lsGet('ctq', ''));
      const bar = el('div', 'display:grid;grid-template-columns:repeat(5,minmax(0,1fr));gap:4px'); let ng = lsGet('ctn', ''); let onlyKnown = lsGet('ctk', false);
      const res = el('div', 'display:grid;grid-template-columns:minmax(0,1fr);gap:5px');
      const mk = () => { bar.replaceChildren(); for (const [k, l] of [['', 'Tất cả']].concat(Object.entries(NGHE))) { const b = btn(l, () => { ng = k; lsSet('ctn', k); mk(); draw(); }, ng === k ? 'nut-chinh' : 'nut-phu'); b.style.whiteSpace = 'normal'; b.style.padding = '5px 2px'; b.style.fontSize = '12px'; bar.append(b); } };
      const kb = btn('', () => { onlyKnown = !onlyKnown; lsSet('ctk', onlyKnown); kb.textContent = (onlyKnown ? '☑' : '☐') + ' Chỉ phương đã học (' + known.size + ')'; draw(); }, 'nut-nho'); kb.textContent = (onlyKnown ? '☑' : '☐') + ' Chỉ phương đã học (' + known.size + ')';
      const price = (id) => safe(() => ctx.content.items.get(id)?.gia, 0) || 0;
      // Sắp xếp: làm được trước · phẩm cao trước · lãi nhiều trước (giá bán theo tỉ lệ bán của game trừ giá gốc nguyên liệu)
      let sx = lsGet('cts', 'lam'); const duNL = (d) => (d.chu || []).every((c) => (tui[c.id] || 0) >= (c.so || 1)) && known.has(d.id);
      const laiOf = (d) => Math.round(price(d.ra) * ban) - (d.chu || []).reduce((s2, c) => s2 + price(c.id) * (c.so || 1), 0) - (d.linh_thach || 0);
      const sapXep = (arr) => sx === 'pham' ? [...arr].sort((x, y) => (ctx.content.items.get(y.ra)?.pham_cap || 0) - (ctx.content.items.get(x.ra)?.pham_cap || 0)) : sx === 'lai' ? [...arr].sort((x, y) => laiOf(y) - laiOf(x)) : sx === 'lam' ? [...arr].sort((x, y) => (duNL(y) - duNL(x)) || (known.has(y.id) - known.has(x.id))) : arr;
      const sxBox = hang('Xếp theo', 'Làm được: đủ nguyên liệu và đã học lên đầu. Phẩm: thành phẩm phẩm cao trước. Lãi: giá bán ước tính trừ giá gốc nguyên liệu, cao trước.', chonNut([['lam', 'Làm được'], ['pham', 'Phẩm'], ['lai', 'Lãi'], ['', 'Gốc']], (v) => sx === v, (v) => { sx = v; lsSet('cts', v); draw(); }));
      const draw = () => {
        lsSet('ctq', q.value); res.replaceChildren(); const nq = norm(q.value); let n = 0; const lim = draw.lim || 12;
        for (const d of sapXep(all)) {
          if (ng && d.nghe !== ng) continue; if (onlyKnown && !known.has(d.id)) continue;
          if (nq && !norm(d.ten + ' ' + itemName(ctx, d.ra) + ' ' + (d.chu || []).map((c) => itemName(ctx, c.id)).join(' ')).includes(nq)) continue;
          if (++n > lim) break;
          const out = ctx.content.items.get(d.ra); const cost = (d.chu || []).reduce((s2, c) => s2 + price(c.id) * (c.so || 1), 0) + (d.linh_thach || 0); const sell = Math.round(price(d.ra) * ban);
          const lai = cost > 0 ? Math.round(((sell - cost) / cost) * 100) : null; const enough = (d.chu || []).every((c) => (tui[c.id] || 0) >= (c.so || 1));
          const head = (known.has(d.id) ? '' : '🔒 ') + (NGHE[d.nghe] || d.nghe).split(' ')[0] + ' ' + (out?.ten || d.ra) + (out?.pham_cap ? ' · ' + PHAM[out.pham_cap] : '');
          const canMake = enough && known.has(d.id) && (Number(nv.linhThach) || 0) >= (Number(d.linh_thach) || 0);
          const c = card(head, null, enough && known.has(d.id) ? 'xanh' : null, canMake ? btn('⚗ Luyện chế', openLuyenChe, 'nut-chinh') : null, icon(d.ra, 30),
            (known.has(d.id) ? 'Đã học phương này.' : 'Chưa học: phải có "' + d.ten + '" mới chế được. Nguồn phương: ' + (d.nguon || []).map((x) => NGUON_DP[x] || x).join(', ') + '.') + (d.mo_ta ? '\n' + d.mo_ta : '') + (out?.mo_ta ? '\nThành phẩm: ' + out.mo_ta : ''));
          for (const ci of d.chu || []) { const have = tui[ci.id] || 0; const ok = have >= (ci.so || 1);
            const kinds = [...new Set(((srcReady(ctx) || new Map()).get(ci.id) || []).filter((s3) => s3.kind !== 'shelf').map((s3) => SOURCE_LABEL[s3.kind] || s3.kind))].slice(0, 3).join(', ');
            const wb = whereBuyText(ctx, ci.id); const ic2 = null;
            const l = line((ok ? '✓ ' : '✕ ') + itemName(ctx, ci.id) + ' ×' + (ci.so || 1) + ' · có ' + have, null, ok ? MUC.xanh : MUC.do); if (ic2) l.prepend(ic2); c.append(l);
            if (!ok && wb) { const wn = whereBuyNode(ctx, ci.id, 2); if (wn) { wn.style.paddingLeft = '26px'; c.append(wn); } } else if (!ok) { const w2 = el('div', S.sub + ';padding-left:26px', (SHOP.busy ? '⏳ Đang dò kệ hàng các tiệm…' : 'Chưa thấy tiệm nào (đã khám phá) đang bày bán. ' + (kinds ? 'Kiếm qua: ' + kinds + '.' : ''))); c.append(w2); }
            l.setAttribute('data-tip', itemName(ctx, ci.id) + ': giá gốc ' + num(price(ci.id)) + ' linh thạch.\n' + (wb ? 'Đang bày bán (kệ hiện tại, tiệm gần nhất trước): ' + wb.slice(2) + '.\n' : '') + (kinds ? 'Nguồn khác trong dữ liệu game: ' + kinds + '.\n' : '') + GRADE_RULE(ctx.content.items.get(ci.id)) + '\nTiệm làm mới kệ theo kỳ; món có thể hết khi bạn tới. Canh món ở thẻ Tìm đồ để được báo.'); }
          const eco1 = line('💰 Phí mỗi mẻ ' + num(d.linh_thach || 0) + ' · vốn ~' + num(cost) + ' · bán ~' + num(sell) + (lai !== null ? ' · ' + (lai >= 0 ? 'lời ' : 'lỗ ') + Math.abs(lai) + '%' : ''), null, lai === null ? null : lai >= 20 ? MUC.xanh : lai >= 0 ? MUC.vang : MUC.do);
          eco1.setAttribute('data-tip', 'Ước tính theo giá gốc trong dữ liệu game: vốn = tổng giá gốc nguyên liệu + phí mẻ; bán = giá gốc thành phẩm × ' + ban + ' (tỉ lệ bán của game). Giá thật ở tiệm lệch khoảng ±' + Math.round(drift * 100) + '%, bán dồn một món nhiều thì giá giảm (thị trường bão hòa). Nguyên liệu tự hái, tự săn thì vốn thấp hơn nhiều.');
          c.append(eco1); res.append(c);
        }
        if (!n) res.append(el('div', S.sub, 'Không thấy phương nào.')); else if (n > lim) res.append(row(btn('Xem thêm 12 phương', () => { draw.lim = lim + 12; safe(draw); }, 'nut-nho'), el('span', S.sub, 'hoặc gõ chữ để lọc')));
      };
      let qt = null; q.oninput = () => { clearTimeout(qt); draw.lim = 12; qt = setTimeout(() => safe(draw), 250); };
      if (!SHOP.idx || SHOP.key !== seedKey() + '|' + Math.floor(ctx.run.nam)) buildShopIndex(ctx, again);
      mk(); a.append(el('div', S.sub, 'Đủ ' + all.length + ' phương của game. 🔒 là phương chưa học. Viền xanh: đã học và đủ nguyên liệu, chế được ngay (cần đan lô / chỗ luyện như game yêu cầu).'), q, bar, row(kb), sxBox, res); draw();
    },
    /*@HET v_ct*/
    /*@KHOI v_qdv v1*/
    qdv(a, ctx, again) {
      safe(() => nhacDau(a, ctx, 'qd'));
      const run = ctx.run; const nv = run.nhanVat; const nam = run.nam; const g = G();
      safe(() => suKienDangGap(a, ctx)); safe(() => viecDaNhan(a, ctx));   // 4.3
      safe(() => { const L = phuTT(ctx); if (!L.length) return; const c = card('🌀 Truyền tống phù', L.map((x) => x.ten + ' ×' + x.n + ' · tầm ' + (x.tam || '?')).join('\n') + '\nChạm để dùng: game mở màn chọn nơi đến (chỉ tới nơi đã khám phá, trong tầm).'); c.append(row(...L.map((x) => btn('🌀 ' + x.ten, () => dungPhuTT(ctx, x), 'nut-nho')))); a.append(c); });
      const sit = [];
      if (run.truyDuoi) sit.push(['do', 'Đang bị truy đuổi', 'Đi xa khỏi kẻ đuổi, vào thành có người canh giữ, hoặc quay lại đánh nếu game dự đoán thắng.']);
      if (Number(nv.thuongThe) > 0) sit.push(['vang', 'Đang bị thương', 'Bế quan dưỡng thương hoặc dùng đan trị thương trước khi đánh tiếp; thua khi trọng thương có thể mất mạng.']);
      if (Object.keys(nv.choCat || {}).length) sit.push(['vang', 'Túi đầy', 'Đồ mới đang được game để riêng chờ cất: bán bớt ở tiệm, cất vào kho động phủ, hoặc vứt món rẻ.']);
      if ((Number(nv.linhThach) || 0) < 100) sit.push(['vang', 'Sắp hết linh thạch', 'Bán bớt đồ thừa ở tiệm, làm việc tông giao, săn yêu thú lấy nguyên liệu bán.']);
      if (Number(nv.binhCanh) > 0) sit.push(['vang', 'Kẹt bình cảnh', 'Xem Tu luyện → Mục tiêu → Bình cảnh: đan phá bình cảnh đúng cảnh giới và tiệm đang bán.']);
      a.append(nhomT('Gặp chuyện thì làm gì'));
      if (sit.length) for (const [m, t, x] of sit) a.append(card(t, x, m)); else a.append(el('div', S.sub, '🟢 Lúc này không có chuyện gì cần lo.'));
      a.append(fold('qd_tinhhuong', '📖 Cẩm nang tình huống', 'Bị truy sát, bị thương, túi đầy, hết linh thạch, sắp hết thọ, kẹt bình cảnh', (b) => {
        for (const [t, x] of [['Bị truy đuổi', 'Đi xa, vào thành có người canh, hoặc đánh nếu game dự đoán thắng. Tự săn của mod tự dừng khi bị truy đuổi.'], ['Bị thương', 'Bế quan dưỡng thương hoặc dùng đan trị thương. Đừng đột phá lúc bị thương: thất bại có thể chết.'],
          ['Túi đầy', 'Bán, cất kho động phủ, vứt đồ rẻ. Đồ mới vẫn được giữ riêng chờ cất.'], ['Hết linh thạch', 'Bán đồ thừa, làm việc tông giao, săn yêu thú lấy nguyên liệu bán.'],
          ['Sắp hết thọ', 'Đột phá lên cảnh giới mới để được cộng thọ, hoặc tìm đan tăng thọ.'], ['Kẹt bình cảnh', 'Dùng đan phá bình cảnh đúng cảnh giới khi bế quan, hoặc chờ cơ duyên.']]) b.append(el('div', S.txt, '· ' + t + ': ' + x)); }));
      // sự kiện "?" quanh đây
      const LV = { an_toan: '🟢', ngang_suc: '🟡', hiem: '🔴', tu_dia: '🟣' };
      // giống cách game hiện dấu "?": sự kiện trong tầm đi lại của cảnh giới (world.distance ≤ tamDiLai)
      const tam = safe(() => C('kernel/realms').CANH_GIOI[nv.canhGioi].tamDiLai, null); const W = ctx.world || safe(() => TT.game.readCtx().world, null);
      const inRange = (sl) => (W && W.distance && typeof tam === 'number') ? safe(() => W.distance(run.viTri, sl) <= tam, false) : visible(ctx, sl);
      const ev = []; for (const n of Object.values(run.nodes || {})) { if (!n || !n.encounter || run.active?.slot === n.slot || !inRange(n.slot)) continue; if (n.hetHanNam !== undefined && n.hetHanNam <= nam) continue;
        const ty = travelY(ctx, n.slot); if (typeof ty !== 'number') continue; ev.push({ n, ty, lv: regionLevel(ctx, n.slot), def: safe(() => ctx.content.encounters.get(n.encounter), null) }); }
      const lon = (x) => (CFG.suKienThuong !== false && (safe(() => bigOfEnc(ctx.content, x.def), []) || []).length ? 1 : 0); ev.sort((p, q) => (lon(q) - lon(p)) || (p.ty - q.ty));
      a.append(nhomT('Sự kiện trong tầm (dấu ? trên bản đồ) · ' + ev.length));
      if (!ev.length) a.append(el('div', S.sub, 'Không có sự kiện nào trong tầm đi lại của bạn lúc này.'));
      const evMo = !!OPEN.qd_ev; const evN = evMo ? 20 : 3;
      for (const x of ev.slice(0, evN)) { const l = line((LV[x.lv] || '⚪') + ' ' + (x.def?.ten || 'Sự kiện') + ' · ' + placeName(ctx, x.n.slot) + ' · ' + diMat(x.ty) + (x.n.hetHanNam ? ' · còn ' + yrs(x.n.hetHanNam - nam) : '') + (CFG.suKienThuong !== false && bigOfEnc(ctx.content, x.def).length ? ' · 💎 ' + bigOfEnc(ctx.content, x.def).join(' · ') : ''), goBtn(ctx, x.n.slot), MUC_MAU[x.lv]);
        l.setAttribute('data-tip', (mucTen(x.lv) || 'Chưa rõ mức hiểm') + ': màu theo mức nguy hiểm game tính cho vùng đó. Mod chỉ liệt kê, không vẽ lên bản đồ.'); a.append(l); }
      if (ev.length > evN) { const b = btn(evMo ? 'Thu gọn ▴' : 'Xem thêm ' + (Math.min(ev.length, 20) - evN) + ' ▾', () => { OPEN.qd_ev = !evMo; lsSet('open', OPEN); again(); }, 'nut-nho'); a.append(row(b)); } else if (evMo && ev.length > 3) a.append(row(btn('Thu gọn ▴', () => { OPEN.qd_ev = false; lsSet('open', OPEN); again(); }, 'nut-nho')));
      if (evMo && ev.length > 20) a.append(el('div', S.sub, '… còn ' + (ev.length - 20) + ' sự kiện xa hơn.'));
      // tiệm, chỗ bế quan
      a.append(nhomT('Tiệm và chỗ bế quan gần'));
      const near = []; for (const [sl] of Object.entries(run.noiChon || {}).filter(([, v]) => v && v.chuNhan === 'nguoi_choi' && v.dongPhu)) near.push(['🏠 Động phủ của bạn', sl]);
      const tmS = run.tongMon?.slot; if (tmS) near.push(['🏯 Tông môn của bạn', tmS]);
      if (!SHOP.idx) { safe(() => buildShopIndex(ctx, () => again())); a.append(el('div', S.sub, '⏳ Đang dò các tiệm đã khám phá…')); }
      else { const seen = new Set(); const sh = []; for (const l of SHOP.idx.values()) for (const x of l) { const k = x.ten + '|' + x.slot; if (seen.has(k)) continue; seen.add(k); sh.push(x); }
        sh.map((x) => ({ ...x, y: travelY(ctx, x.slot) })).filter((x) => typeof x.y === 'number').sort((p, q) => p.y - q.y).slice(0, 6).forEach((x) => near.push(['🏪 ' + x.ten, x.slot])); }
      for (const [t, sl] of near) { const ty = travelY(ctx, sl); a.append(line(t + ' · ' + placeName(ctx, sl) + (typeof ty === 'number' ? ' · ' + diMat(ty) : ''), goBtn(ctx, sl))); }
      // yêu thú ở đây
      const ts = safe(() => (g.targetHuntBlock && !g.targetHuntBlock()) ? g.huntTargets() : [], []) || [];
      if (ts.length) { a.append(nhomT('Yêu thú ở đây')); for (const t of ts.slice(0, 8)) { const lv = ruiRo(t.id, false); a.append(line((LV[lv] || '⚪') + ' ' + t.ten + ' · ' + (mucTen(lv) || '?') + ' · lần dấu ~' + yrs(t.months / 12), null, MUC_MAU[lv])); }
        a.append(el('div', S.sub, 'Muốn săn tự động: Tự động → Tự săn.')); }
    },
    /*@HET v_qdv*/
    /*@KHOI v_pbv v1*/
    pbv(a, ctx) {
      const nv = ctx.run.nhanVat; const nt = nv.natal; const ct = ctx.content; const N = C('character/natal'); const NR = C('character/natalRunes'); const BN = C('balance/natal');
      const TANG = C('progress/natal_hooks').TEN_TANG || ['Tầng 1', 'Tầng 2', 'Tầng 3', 'Viên mãn']; const TEXP = BN.NATAL_TIER_EXP || [0, 30, 90, 200]; const GN = NR.RUNE_GROUP_NAME || {}; const MAXL = BN.NATAL_RUNE_MAX_LEVEL || 4;
      const ok = (t, x) => line('✓ ' + t + (x ? ': ' + x : ''), null, MUC.xanh); const no = (t, x) => line('· ' + t + ': ' + x, null, 'var(--muc-nhat)');
      if (nt) {
        const tier = safe(() => N.natalTier(nt.exp), 0); const nx = TEXP[tier + 1]; const maxG = safe(() => N.maxGradeForRealm(nv.canhGioi), null); const slots = safe(() => N.natalSlotCount(nt), null);
        const c = card('Bản mệnh: ' + itemName(ctx, nt.item), [PHAM[nt.grade] ? PHAM[nt.grade] + ' phẩm' + (maxG ? (nt.grade >= maxG ? ' (tối đa ở cảnh giới này)' : ' · cảnh giới này lên được tới ' + PHAM[maxG]) : '') : '', TANG[tier] + (nx ? ' · tâm huyết ' + num(nt.exp) + '/' + num(nx) + ' để lên ' + TANG[tier + 1] : ' · tâm huyết ' + num(nt.exp)), slots !== null ? 'ô khắc văn ' + (nt.runes || []).length + '/' + slots : ''].filter(Boolean).join('\n'), 'xanh', null, icon(nt.item, 34), 'Bản mệnh lớn theo bạn: thắng trận, đột phá, Huyết luyện cho thêm tâm huyết; đủ Viên mãn thì Dưỡng giai lên phẩm. Số liệu đọc thẳng từ game.');
        if (safe(() => N.isNatalDamaged(nv), false)) c.append(line('⚠ Bản mệnh đang chấn tổn: chiêu và văn tạm tắt. Tĩnh dưỡng ở bảng Bản mệnh của game.', null, MUC.do));
        a.append(c);
        const nDv = (nt.innate ? 1 : 0) + (nt.runes || []).length + Object.keys(nv.natalRunes || {}).filter((id) => id !== nt.innate?.id && !(nt.runes || []).includes(id)).length;
        a.append(fold('pb_divan', '✒ Dị văn (' + nDv + ')', 'Bẩm sinh, đang khắc, đã ngộ chưa khắc · chạm để xem', (a) => {
        const rl = (id, tag) => { const lo = safe(() => N.runeLore(nv, id), null) || {}; const R0 = NR.RUNES?.[id] || {}; const lv = lo.level ?? 0;
          const ch = safe(() => N.runeUpgradeChance(lo), null); const full = lv >= MAXL;
          const r = card((R0.name || id) + ' · bậc ' + lv + '/' + MAXL + (tag ? ' · ' + tag : ''), [GN[R0.group] ? 'Nhóm ' + GN[R0.group] : '', safe(() => NR.describeRune(id, lv, lo.mutant), '') || '', full ? 'Đã đầy bậc' : typeof ch === 'number' ? 'Bồi lên bậc kế: ' + Math.round(ch * 100) + '%' : ''].filter(Boolean).join(' · '), null);
          return r; };
        if (nt.innate) a.append(rl(nt.innate.id, 'bẩm sinh'));
        for (const id of nt.runes || []) a.append(rl(id, 'đang khắc'));
        const idle = Object.keys(nv.natalRunes || {}).filter((id) => id !== nt.innate?.id && !(nt.runes || []).includes(id));
        for (const id of idle) { const blk = safe(() => N.engraveBlock(nv, id, NR.RUNES), null); const r = rl(id, 'đã ngộ, chưa khắc'); r.style.borderLeft = '4px solid ' + (blk ? MUC.vang : MUC.xanh); r.append(el('div', S.sub, blk ? 'Chưa khắc được: ' + blk : 'Khắc được ngay' + (safe(() => N.engraveCost(nv, id), 0) ? ' (tốn ' + num(N.engraveCost(nv, id)) + ' linh thạch)' : ' (miễn phí)') + ' ở bảng Bản mệnh của game.')); a.append(r); }
        }));
        a.append(nhomT('Việc làm được'));
        const asc = safe(() => N.ascendBlock(nv), 'Không đọc được'); const q = safe(() => N.ascendQuote(nv, nt), null);
        a.append(asc ? no('Dưỡng giai (lên phẩm)', asc) : ok('Dưỡng giai lên ' + (PHAM[nt.grade + 1] || '') + ' phẩm', q ? 'tốn ' + num(q.stone) + ' linh thạch, ' + yrs(q.years) + ', đốt tinh huyết ' + num(q.essence) + ' năm thọ, thất bại ' + q.failPercent + '%' : ''));
        const tp = safe(() => N.temperBlock(nv), 'Không đọc được'); a.append(tp ? no('Huyết luyện', tp) : ok('Huyết luyện', 'đốt tinh huyết lấy thêm tâm huyết cho bản mệnh'));
        const dv = safe(() => N.devourLeft(nv), null); if (typeof dv === 'number') a.append(dv > 0 ? ok('Nuốt pháp khí', 'còn ' + dv + ' lần ở cảnh giới này') : no('Nuốt pháp khí', 'hết lượt ở cảnh giới này'));
        // Nên nuốt món nào: điểm tâm huyết theo đúng devourPoints của game (món thấp hơn ≥3 phẩm chỉ được 50%), dị văn có thể ngộ theo runePoolOf
        { const pkT = Object.keys(nv.tuiDo || {}).filter((id) => (nv.tuiDo[id] || 0) > 0 && id !== nt.item && safe(() => ct.items.get(id)?.loai === 'phap_khi', false)).map((id) => ct.items.get(id))
            .map((it) => ({ it, d: safe(() => N.devourPoints(nt, it.pham_cap), 0) || 0, pool: safe(() => NR.runePoolOf(it), []) || [] })).sort((x, y) => y.d - x.d);
          if (pkT.length) a.append(fold('pb_nuot', '🍽 Nên nuốt món nào (' + pkT.length + ' pháp khí trong túi)', (typeof dv === 'number' ? 'Năm nay còn ' + dv + ' lượt' : '') + ' · xếp theo điểm tâm huyết', (b) => {
            for (const x of pkT.slice(0, 8)) { const van = x.pool.map((id) => NR.RUNES?.[id]?.name).filter(Boolean); const moi = x.pool.filter((id) => !(nv.natalRunes || {})[id]);
              b.append(card(x.it.ten, (PHAM[x.it.pham_cap] || '') + ' phẩm · +' + num(x.d, 1) + ' điểm' + (x.d < (safe(() => N.devourPoints(nt, nt.grade), 0) || 0) * 0.6 ? ' (thấp hơn ≥3 phẩm: chỉ 50%)' : '') + (van.length ? '\nCó thể ngộ: ' + van.slice(0, 5).join(', ') + (moi.length ? ' · ' + moi.length + ' văn chưa có' : '') : ''), moi.length ? 'xanh' : null, null, icon(x.it.id, 28))); }
            b.append(el('div', S.sub, 'Nuốt ở bảng Bản mệnh của game. Món nhiều văn chưa có (viền xanh) giúp mở dị văn mới.')); })); }
        const coViec = !asc || !tp || (typeof dv === 'number' && dv > 0) || idle.some((id) => !safe(() => N.engraveBlock(nv, id, NR.RUNES), 'x'));
        if (coViec) a.append(goiY('pb_lam', card(null, 'Có việc làm được ngay ở bảng Bản mệnh của game (trong bảng Nhân vật).', 'xanh'), lamNut('Mở Bản mệnh', 'character', ['vật cùng mệnh', itemName(ctx, nt.item)])));
        a.append(el('div', S.sub, 'Mod chỉ xem và chỉ chỗ, không đổi gì.'));
      } else a.append(lock('Chưa có bản mệnh', nv.canhGioi < 2 ? 'Từ Trúc Cơ mới tế luyện được pháp khí làm bản mệnh' : 'Chọn một pháp khí hợp ý, Tế luyện ở bảng Bản mệnh của game'));
      const pk = Object.entries(nv.tuiDo || {}).filter(([id]) => safe(() => ct.items.get(id)?.loai === 'phap_khi', false));
      a.append(fold('pb_tui', '🗡 Pháp khí trong túi (' + pk.length + ')', pk.length ? 'Xếp theo phẩm · chạm để xem' : 'Chưa có pháp khí nào', (a) => {
      if (!pk.length) a.append(el('div', S.sub, 'Chưa có pháp khí nào trong túi.'));
      for (const [id, n] of pk.sort((p, q2) => (ct.items.get(q2[0])?.pham_cap || 0) - (ct.items.get(p[0])?.pham_cap || 0)).slice(0, 30)) { const it = ct.items.get(id); const cg = it.canh_gioi; const dung = cg === undefined || cg <= nv.canhGioi;
        a.append(card(it.ten + (n > 1 ? ' ×' + n : ''), [PHAM[it.pham_cap] ? PHAM[it.pham_cap] + ' phẩm' : '', cg !== undefined ? (dung ? '✓ dùng được' : 'cần ' + realmName(cg, 0).replace(/ Sơ kỳ$/, '')) : ''].filter(Boolean).join(' · '), dung ? null : 'vang', null, icon(id, 30))); }
      }));
      const tb = Object.entries(nv.trangBi || {}); if (tb.length) { a.append(nhomT('Dụng cụ đang dùng')); a.append(el('div', S.txt, tb.map(([, id]) => itemName(ctx, id)).join(' · '))); }
      a.append(el('div', S.sub, 'Chạm vào hình món để xem thuộc tính.'));
    },
    /*@HET v_pbv*/
    /*@KHOI v_nlv v1*/
    nlv(a, ctx) {
      const nv = ctx.run.nhanVat; const fam = nv.familiars || []; const ct = ctx.content; const FF = C('familiar/familiar'); const GR = C('familiar/growth'); const P = C('familiar/passive'); const PET = C('familiar/pet'); const CAP = C('familiar/capacity');
      const HE = { kim: 'Kim', moc: 'Mộc', thuy: 'Thủy', hoa: 'Hỏa', tho: 'Thổ', loi: 'Lôi', bang: 'Băng', phong: 'Phong', am: 'Ám', quang: 'Quang' };
      const TK = { hien: 'Hiền', nghich: 'Nghịch', kieu: 'Kiêu', nhat: 'Nhát', tham_an: 'Tham ăn' };
      const used = safe(() => CAP.familiarBagUsed(nv), fam.length); const max = safe(() => CAP.familiarBagMax(nv), null); const up = safe(() => CAP.familiarUpgradeCost(nv, ct), null);
      a.append(card('Chuồng linh thú: ' + used + (max ? '/' + max : '') + ' chỗ', up ? 'Mở rộng thêm ' + up.add + ' chỗ: ' + num(up.cost) + ' linh thạch, cần ' + realmName(up.realm, 0).replace(/ Sơ kỳ$/, '') + (nv.canhGioi < up.realm ? ' (chưa đủ cảnh giới)' : nv.linhThach < up.cost ? ' (thiếu ' + num(up.cost - nv.linhThach) + ' linh thạch)' : ' (làm được ngay)') : 'Đã mở rộng tối đa.', null));
      // Trứng trong túi: tỉ lệ huyết mạch khi ấp, đúng hàm ritualAptitudeOdds của game (chưa tính phụ liệu)
      { const RI = C('familiar/ritual'); const trung = Object.keys(nv.tuiDo || {}).filter((id) => (nv.tuiDo[id] || 0) > 0 && safe(() => ct.items.get(id)?.loai === 'trung_thu', false));
        if (trung.length && RI.ritualAptitudeOdds) a.append(fold('nl_trung', '🥚 Trứng trong túi (' + trung.length + ')', 'Tỉ lệ huyết mạch khi ấp, theo hàm của game', (b) => {
          for (const id of trung) { const rits = [...(ct.rituals?.values?.() || [])].filter((r) => safe(() => id in RI.ritualMains(ct, r), false));
            for (const r of rits.slice(0, 2)) { const od = safe(() => RI.ritualAptitudeOdds(ct, r, id, []), null); if (!Array.isArray(od)) continue;
              const gop = new Map(); od.forEach((p, i) => { const l = safe(() => FF.aptitudeLabel({ aptitude: i }), null) || ('Bậc ' + (i + 1)); gop.set(l, (gop.get(l) || 0) + p); });   // cùng tên huyết mạch thì cộng lại
              const nhan = [...gop].filter(([, p]) => p > 0.0005).map(([l, p]) => l + ' ' + Math.round(p * 1000) / 10 + '%');
              const c = card(itemName(ctx, id) + ' · ' + (r.ten || r.id), nhan.join(' · '), null, null, icon(id, 28)); const ry = safe(() => RI.ritualYears(ct, r), null); if (typeof ry === 'number') c.append(el('div', S.sub, 'Ấp mất ' + yrs(ry) + '.'));
              if (safe(() => RI.isRareEgg(ct, id), false)) c.append(el('div', S.sub, '✨ Trứng hiếm: có thêm cơ hội ra linh thú quý.')); b.append(c); } }
          b.append(el('div', S.sub, 'Phụ liệu khi ấp có thể đẩy tỉ lệ lên; chọn ở bảng Ấp của game.')); })); }
      a.append(nhomT('Linh thú (' + fam.length + ')'));
      NL_CAM = null; if (fam.length) a.append(fold('nl_an', '🍖 Cho ăn tự động', CFG.tuAn ? 'Đang bật · giữ ≥ ' + (CFG.anGiu ?? 20) + '% linh thạch' : 'Đang tắt (chỉ nhắc)', (b) => {   // 4.3
        b.append(batTat('Tự cho ăn lúc rảnh', () => !!CFG.tuAn, (v) => { CFG.tuAn = v; }, 'Mặc định tắt. Bật thì lúc không có trận/sự kiện dở, mod cho linh thú ăn liệu rẻ nhất bằng lệnh của game; dừng ở bình cảnh; không dùng đồ đang canh, đan đột phá, nguyên liệu luyện chế.'));
        b.append(hang('Giữ lại tối thiểu (% linh thạch)', 'Không cho ăn nếu phần linh thạch kèm theo làm tụt dưới mức này.', soO(() => CFG.anGiu ?? 20, (v) => { CFG.anGiu = Math.max(0, Math.min(90, Math.round(v))); }, 0, 90, 5))); }));
      if (!fam.length) a.append(el('div', S.sub, 'Chưa có linh thú. Thu phục khi thắng yêu thú (game hỏi), hoặc ấp trứng thú.'));
      for (const f of fam.slice().sort((x, y) => (nv.petSlot === y.id) - (nv.petSlot === x.id))) {
        const def = safe(() => FF.familiarDef(ct, f), null); const ten = f.ten || def?.ten || 'Linh thú'; const deo = nv.petSlot === f.id;
        a.append(fold('nl_f_' + f.id, (deo ? '⚔ ' : '') + ten + (deo ? ' · đang xuất chiến' : ''), [safe(() => FF.familiarRankLabel(ct, f), ''), 'huyết mạch ' + safe(() => FF.aptitudeLabel(f), f.aptitude || '?')].filter(Boolean).join(' · '), (a) => {
        const inj = safe(() => FF.injuryLevel(f), 0); const thr = safe(() => GR.stageThreshold(f), null); const kt = safe(() => GR.isBottleneck(f), false);
        const c = card((deo ? '★ ' : '') + ten + (def && f.ten && f.ten !== def.ten ? ' (' + def.ten + ')' : ''), [safe(() => FF.familiarRankLabel(ct, f), ''), 'huyết mạch ' + safe(() => FF.aptitudeLabel(f), f.aptitude), HE[f.element] ? 'hệ ' + HE[f.element] : '', TK[f.temper] ? 'tính ' + TK[f.temper] : '', 'thân thiết ' + Math.round(f.bond || 0), deo ? 'đang đeo' : '', inj ? safe(() => FF.injuryName(f), 'bị thương') : ''].filter(Boolean).join(' · '), inj ? 'vang' : deo ? 'xanh' : null);
        if (thr) c.append(el('div', S.sub, 'Kinh nghiệm ' + num(f.exp || 0, 1) + '/' + num(thr) + (kt ? ' · đang kẹt bình cảnh: cần đột phá giai mới lên tiếp' : '')));
        safe(() => { const k = keHoachAn(ctx, f, NL_CAM || (NL_CAM = lieuCam(ctx))); if (!k.id) { if (!kt) c.append(el('div', S.sub, '🍖 Chưa cho ăn: ' + k.chan + '.')); return; }   // 4.3 mục 13
          c.append(line('🍖 Có thể cho ăn: ' + k.ten + ' ×' + k.n + (k.stone ? ' (kèm ' + num(k.stone * k.n) + ' linh thạch)' : '') + ' · liệu rẻ nhất, game tự dừng ở bình cảnh', btn('Cho ăn', async () => { if (!(await hoiChac('Cho ' + ten + ' ăn ' + k.ten + ' ×' + k.n + '?', 'Dùng đúng lệnh cho ăn của game. Đã chừa đồ đang canh, đan đột phá, nguyên liệu luyện chế, và giữ ≥ ' + (CFG.anGiu ?? 20) + '% linh thạch.'))) return; const e = safe(() => choAn(f, k), 'lỗi'); toast(e ? '⚠ ' + e : '🍖 Đã cho ăn'); NL_CAM = null; rebuildAll(); }, 'nut-nho'))); });
        const ps = (f.passives || []).map((p) => (safe(() => P.passiveTierName(p), '') || '') + ' · ' + (safe(() => P.passiveText(p), '') || p.id)); if (ps.length) { c.append(el('div', S.sub, 'Thiên phú:')); for (const x of ps) c.append(el('div', S.txt, '· ' + x)); }
        const sk = (f.skills || []).map((id) => safe(() => ct.chieuDich.get(id)?.ten, null) || id); if (sk.length) c.append(el('div', S.sub, 'Chiêu: ' + sk.join(', ')));
        const br = safe(() => GR.evolveBranches(ct, f), []) || [];
        for (const b of br) { const mats = safe(() => GR.evolveMaterials(ct, nv, f, b), b.lieu) || {}; const ch = safe(() => GR.evolveChance(ct, f, b.id), null);
          const parts = Object.entries(mats).map(([id, k]) => { const co = nv.tuiDo?.[id] || 0; return itemName(ctx, id) + ' ' + Math.min(co, k) + '/' + k + (co >= k ? ' ✓' : ''); }); const du = Object.entries(mats).every(([id, k]) => (nv.tuiDo?.[id] || 0) >= k);
          c.append(line('Tiến hóa → ' + (safe(() => ct.enemies.get(b.id)?.ten, b.id) || b.id) + ': ' + parts.join(' · ') + (typeof ch === 'number' ? ' · thành công ' + Math.round(ch * 100) + '%' : '') + (du ? ' · đủ nguyên liệu' : ''), null, du ? MUC.xanh : null));
          if (du) goiY('nl_tien_hoa|' + f.id + '|' + b.id, c, lamNut('Tiến hóa', 'familiar', [ten])); }
        if (!br.length && def) c.append(el('div', S.sub, (def.tien_hoa || []).length ? 'Chưa tới lúc tiến hóa: cần lên giai cao hơn.' : 'Loài này không có nhánh tiến hóa.'));
        const mood = safe(() => PET.petMoodText(f, ctx.run.nam), ''); if (mood) c.append(el('div', S.sub + ';font-style:italic', mood));
        // 3.2.0 · game 0.3.2: nâng huyết mạch bằng liệu, tẩy dòng xấu (familiar/refine của game)
        { const RF = C('familiar/refine'); const ds = (pl) => pl.plan.map(([id, k]) => itemName(ctx, id) + ' ×' + k).join(', ') + (pl.stones ? ' + ' + num(pl.stones) + ' linh thạch' : '');
          if (RF.refinePlan) { const thr = safe(() => RF.refineThreshold(f), 0); const lock = safe(() => RF.refineLock(f), null); const done = safe(() => RF.refinedThisRealm(f), false);
            if (thr > 0) { const pl = safe(() => RF.refinePlan(ct, nv, f), null); const pts = safe(() => RF.refinePoints(f), 0); const duoc = !lock && !done && pl && !pl.error && pl.items > 0;
              c.append(line('⬆ Nâng huyết mạch: đã nạp ' + num(pts) + '/' + num(thr) + ' liệu' + (lock ? ' · ' + lock : done ? ' · đã nâng một bậc trong cảnh giới này của nó' : pl && pl.error ? ' · ' + pl.error : pl && pl.items ? ' · lần nạp tới: ' + ds(pl) : ''), null, duoc ? MUC.xanh : null));
              if (duoc) goiY('nl_nang|' + f.id + '|' + f.realm, c, lamNut('Nâng huyết mạch', 'familiar', [ten])); }
            else c.append(el('div', S.sub, '⬆ Huyết mạch đã tới trần nâng bằng liệu.'));
            for (const p of f.passives || []) { const pid = p && (p.id || p); const cost = safe(() => RF.purgeCost(f, pid), 0); if (!cost) continue; const pp = safe(() => RF.purgePlan(ct, nv, f, pid), null);
              c.append(line('🧹 Dòng xấu "' + ((safe(() => P.passiveText(p), '') || pid)) + '": tẩy cần ' + cost + ' liệu' + (pp && !pp.error ? ' · ' + ds(pp) : pp && pp.error ? ' · ' + pp.error : ''), null, pp && !pp.error ? MUC.vang : null)); } } }
        a.append(c);
        }));
      }
      const eggs = Object.entries(nv.tuiDo || {}).filter(([id]) => safe(() => ct.items.get(id)?.loai === 'trung_thu', false));
      if ((nv.rituals || []).length) a.append(line('Đang ấp ' + nv.rituals.length + ' trứng (xem tiến độ ở bảng Ngự linh của game).', null, MUC.xanh));
      if (eggs.length) a.append(fold('nl_trung_tui', '🥚 Trứng chưa ấp (' + eggs.length + ')', 'Thống kê trứng trong túi · chạm để xem', (a) => { for (const [id, n] of eggs) a.append(card(itemName(ctx, id) + (n > 1 ? ' ×' + n : ''), (PHAM[ct.items.get(id)?.pham_cap] ? PHAM[ct.items.get(id).pham_cap] + ' phẩm · ' : '') + 'ấp ở bảng Ngự linh của game (cần chỗ trống trong chuồng)', null, null, icon(id, 30))); }));
      a.append(el('div', S.sub, 'Cho ăn, tiến hóa, đổi linh thú đeo: bảng Ngự linh của game (phím P). Mod chỉ xem, không đổi gì. Số liệu đọc thẳng từ game.'));
    },
    /*@HET v_nlv*/
    /*@KHOI v_tmv v1*/
    tmv(a, ctx) {
      const g = G(); const tv = safe(() => g.tongMonView && g.tongMonView(), null);
      if (!tv) { a.append(lock('Chưa vào tông môn', 'Vào tông môn (sơn môn mở tuyển, có người tiến cử…) rồi lập công tích để lên chức')); return; }
      const top = el('div', S.card); top.append(el('div', 'font-weight:700;' + F(15) + ';color:var(--muc)', '🏯 ' + tv.ten), el('div', S.txt, 'Đang là: ' + (tv.capBac || '?') + (tv.congTich !== undefined ? ' · công tích ' + num(tv.congTich) : '')));
      if (tv.bacKe) top.append(el('div', S.txt + ';font-weight:700;color:' + (Array.isArray(tv.thieu) && tv.thieu.length ? MUC.vang : MUC.xanh), 'Bậc kế: ' + tv.bacKe + (Array.isArray(tv.thieu) && tv.thieu.length ? ' · còn thiếu: ' + tv.thieu.join(' · ') : ' · đã đủ điều kiện')));
      a.append(top);
      { const dang = AUTO.on && AUTO.mode === 'tong';   /* bản riêng: nút Tự tông vụ ngay trên thẻ Tông môn */
        top.append(row(btn(dang ? '⏹ Dừng tự tông vụ' : '▶ Tự làm tông vụ', () => { if (dang) autoStop('Đạo hữu bấm Dừng.', true); else { if (AUTO.on) autoStop('Đạo hữu bấm Dừng.', true); autoStart(false, 'tong'); } toast(dang ? 'Đã dừng tự tông vụ.' : 'Tự tông vụ đã chạy. Xem nhật ký ở Tự động → Tự Tông Vụ.'); }, dang ? 'nut-phu' : 'nut-chinh'))); }
      const du = tv.law?.duty; if (du) a.append(line('📋 Việc tông giao: ' + (du.name || du.kind) + ' ' + (du.done ?? 0) + '/' + (du.need ?? '?') + (du.yearsLeft !== undefined ? ' · còn ' + yrs(du.yearsLeft) : ''), null, du.yearsLeft !== undefined && du.yearsLeft < 1 ? MUC.do : null));
      if (tv.law && tv.law.guilt > 0) a.append(line('⚖ Tội trạng: ' + tv.law.guilt + (tv.law.summonAt ? ' / ' + tv.law.summonAt + ' (đủ thì bị gọi về xử)' : ''), null, MUC.do));
      if (tv.dacAn) a.append(el('div', S.sub, '✨ Đặc ân: ' + tv.dacAn));
      a.append(el('div', S.sub, 'Số liệu lấy thẳng từ màn Tông môn của game. Lập công tích bằng việc tông giao, nhiệm vụ ở Điện nhiệm vụ, cống nạp.'));
    },
    /*@HET v_tmv*/
    /*@KHOI v_do v1*/
    do(a, ctx, again) {
      VIEWS.canh(a, ctx, again);
    },
    /*@HET v_do*/
    /*@KHOI v_tq v1*/
    tq(a, ctx, again) {
      const run = ctx.run; const nv = run.nhanVat;
      const km = safe(() => fn('character/kinh_mach', 'tinhKinhMach')(nv, ctx.content), null) || {}; const bd = km.biDong || {};
      const sh = safe(() => fn('combat/sheet', 'playerSheet')(nv, ctx.content), null) || {};
      const pct = (v) => (typeof v === 'number' ? (v >= 0 ? '+' : '') + num(v * 100, 1) + '%' : null);
      const R = C('kernel/realms'); const tmax = R.TIEU_MAX ?? 3;
      const need = safe(() => R.tuViCan(nv.canhGioi, nv.tieuCanhGioi), null);
      const maxTho = safe(() => fn('character/character', 'thoNguyenToiDa')(nv), null);
      a.append(section('tq_cg', 'Cảnh giới và thọ', (b) => {
        const con = maxTho ? maxTho - nv.tuoi : null;
        b.append(kv([
          ['Cảnh giới', realmName(nv.canhGioi, nv.tieuCanhGioi), 'Mỗi đại cảnh giới có 4 bậc nhỏ: ' + (R.TIEU_CANH_GIOI || []).join(' → ') + '. Đầy tu vi thì lên bậc nhỏ tiếp; tới Đại viên mãn thì phải đột phá mới lên đại cảnh giới mới.'],
          ['Tu vi', need ? num(nv.tuVi) + ' / ' + num(need) + ' (' + Math.min(100, Math.floor((nv.tuVi / need) * 100)) + '%)' : num(nv.tuVi), 'Tu vi tăng khi bế quan, dùng đan tu luyện, hoặc qua cơ duyên. Đủ mức thì lên bậc tiếp theo.'],
          ['Tuổi / thọ tối đa', Math.floor(nv.tuoi) + ' / ' + (maxTho ? num(maxTho) : '?'), 'Thọ tối đa tính theo cảnh giới, thọ cộng thêm từ đan, cơ duyên. Hết thọ là hết kiếp (luân hồi).'],
          ['Thọ còn', con !== null ? yrs(Math.max(0, con)) : null, 'Lên đại cảnh giới mới được cộng nhiều thọ. Thọ còn ít thì ưu tiên đột phá hoặc tìm đan tăng thọ.'],
          ['Lịch luyện', (() => { const y = safe(() => fn('progress/lich_luyen', 'namLichLuyenCon')(nv), null); return typeof y === 'number' && isFinite(y) ? 'đủ bế quan ~' + yrs(y) : typeof nv.lichLuyen === 'number' ? num(nv.lichLuyen, 1) : null; })(), 'Số năm bế quan còn được nhờ lịch luyện, tính bằng hàm của game ở tốc độ chuẩn (chỗ linh khí khác thì lệch chút). Lịch luyện tích khi đánh trận, đi đường; có mức trần theo cảnh giới. Hết lịch luyện thì bế quan tăng tu vi rất chậm (game ghi rõ ở màn Bế quan).'],
          ['Bình cảnh', Number(nv.binhCanh) > 0 ? num(nv.binhCanh, 2) : null, 'Đang kẹt bình cảnh: cần đan phá bình cảnh hoặc cơ duyên để vượt qua.'],
          ['Linh thạch', num(nv.linhThach), 'Tiền tệ tu tiên: mua đồ, thuê chỗ bế quan, dò hỏi, đấu giá.'],
        ]));
      }, true, 'Tu vi còn thiếu bao nhiêu, thọ còn bao lâu'));
      a.append(section('tq_moi', '📖 Cho người mới: tu tiên là gì?', (b) => {
        b.append(el('div', S.txt, 'Bạn là một người tu tiên: tích tu vi để lên cảnh giới cao hơn, sống lâu hơn và mạnh hơn. Hết thọ thì luân hồi sang kiếp mới. Chạm vào từng dòng để đọc thêm.'));
        b.append(el('div', 'font-weight:700;color:var(--muc);' + F(13), 'Các cảnh giới (từ thấp lên cao)'));
        for (let i = 0; i < (R.CANH_GIOI || []).length; i++) { const r = R.CANH_GIOI[i]; const cur = i === nv.canhGioi;
          const l = el('div', S.txt + (cur ? ';font-weight:700;color:var(--chu-do,#a31d1d)' : ''), (cur ? '➤ ' : '· ') + r.ten + ' · thọ ' + num(r.thoNguyen) + ' năm' + (i > 0 ? ' · đột phá gốc ' + Math.round((r.tiLeDotPha || 0) * 100) + '%' : '') + (cur ? ' (bạn ở đây)' : ''));
          l.setAttribute('data-tip', r.ten + ': thọ nguyên gốc ' + num(r.thoNguyen) + ' năm, mỗi bậc nhỏ cần khoảng ' + num(r.tuViMoiTieu) + ' tu vi trở lên. ' + (i > 0 ? 'Tỉ lệ gốc khi đột phá lên cảnh giới này: ' + Math.round((r.tiLeDotPha || 0) * 100) + '% (đan, đạo tâm, chỗ bế quan cộng thêm).' : 'Người thường, chưa tu luyện.')); b.append(l); }
        const TN = new Map([...(ctx.content.thuatNgu?.values?.() || [])].map((t) => [norm(t.ten), t.nghia]));
        const T = [['Tu vi', 'Lượng tu luyện tích được. Đủ mức thì lên bậc.'], ['Đột phá', 'Bước lên đại cảnh giới mới. Có tỉ lệ thành công; thất bại có thể bị thương, mất tu vi.'],
          ['Bình cảnh', 'Chỗ kẹt khi tu luyện, cần đan hoặc cơ duyên để vượt.'], ['Tâm ma', 'Ma niệm trong lòng. Tâm ma cao làm đột phá khó hơn.'], ['Đạo tâm', 'Ý chí tu đạo, giúp vượt tâm ma khi đột phá.'],
          ['Thọ nguyên', 'Số năm sống tối đa. Lên cảnh giới cao được cộng thọ.'], ['Linh căn', 'Tư chất tu luyện, quyết định tốc độ tu luyện. Thiên linh căn nhanh nhất, ngũ / tạp linh căn chậm.'],
          ['Thể chất', 'Thể trạng bẩm sinh, cho điểm mạnh riêng.'], ['Linh thạch', 'Tiền tệ của giới tu tiên.'], ['Kinh mạch', 'Bảng ô để đặt công pháp, pháp khí. Đặt đúng màu, nối thông về đan điền thì được cộng mạnh.'],
          ['Công pháp', 'Bí kíp tu luyện, đặt lên kinh mạch để tăng tu luyện và chiêu thức.'], ['Pháp khí', 'Vũ khí, bảo vật dùng trong trận, cũng đặt lên kinh mạch.'],
          ['Dị bảo', 'Bảo vật đặc biệt (30 món), mỗi món ở nơi riêng, thường do boss giữ. Có rồi thì game ghi nhận qua các kiếp.'],
          ['Khí vận', 'Vận may: tăng cơ hội gặp cơ duyên, chí bảo.'], ['Cơ duyên', 'Sự kiện may mắn ở một nơi trong một thời gian, bỏ lỡ là mất.'],
          ['Động phủ', 'Chỗ ở riêng: bế quan yên tĩnh, trồng linh dược, đặt trận bàn.'], ['Tông môn', 'Môn phái: cho bổng lộc, chỗ tu, nhiệm vụ.'], ['Luân hồi', 'Hết thọ thì sang kiếp mới; một phần thành tựu được giữ lại.']];
        b.append(el('div', 'font-weight:700;color:var(--muc);' + F(13), 'Từ hay gặp'));
        for (const [k, v] of T) { const l = el('div', S.txt, '· ' + k + ': ' + v); const g = TN.get(norm(k)); l.setAttribute('data-tip', g ? k + ' (theo game): ' + g : k + ': ' + v); b.append(l); }
      }, false, 'Cảnh giới, tu vi, linh căn, dị bảo… giải thích dễ hiểu'));
      a.append(section('tq_tp', 'Thiên phú', (b) => {
        const tc = safe(() => ctx.content.theChat.get(nv.theChat), null);
        const lcDef = safe(() => ctx.content.linhCan.get('linh_can.' + nv.linhCan?.pham), null);
        const HE = { kim: 'Kim', moc: 'Mộc', thuy: 'Thủy', hoa: 'Hỏa', tho: 'Thổ', loi: 'Lôi', bang: 'Băng', phong: 'Phong', am: 'Ám', vo_sac: 'Vô sắc' };
        b.append(kv([
          ['Linh căn', nv.linhCan ? (lcDef?.ten || nv.linhCan.pham) + ' · ' + (nv.linhCan.he || []).map((h) => HE[h] || h).join(', ') : null,
            lcDef ? 'Linh căn nhân tốc độ tu luyện ×' + lcDef.toc_do + ', đột phá ' + (lcDef.dot_pha >= 0 ? '+' : '') + Math.round((lcDef.dot_pha || 0) * 100) + '%, tông môn ưu ái ' + (lcDef.tong_mon >= 0 ? '+' : '') + (lcDef.tong_mon || 0) + ' (số liệu của game).' : null],
          ['Thể chất', tc?.ten || null, tc?.mo_ta || null],
          ['Tốc độ tu luyện', num(safe(() => fn('character/character', 'tocDoTuLuyen')(nv, ctx.content), null), 2), 'Tốc độ game dùng khi bế quan: gồm linh căn, ngộ tính, công pháp trên kinh mạch; bị thương thì giảm.'],
          ['Tông môn', run.tongMon?.slot ? placeName(ctx, run.tongMon.slot) + (run.tongMon.capBac !== undefined ? ' · bậc ' + run.tongMon.capBac : '') : 'chưa có', 'Tông môn cho bổng lộc, chỗ tu luyện, nhiệm vụ. Bậc càng cao bổng lộc càng nhiều.'],
          ['Cống hiến', num(nv.congHien), 'Điểm cống hiến tông môn: đổi đồ trong bảo khố, cần để lên bậc.'],
          ['Thương thế', Number(nv.thuongThe) > 0 ? String(nv.thuongThe) : 'không', 'Bị thương làm giảm tốc độ tu luyện. Thua trận khi đang trọng thương có thể mất mạng: chữa ngay bằng đan.'],
        ]));
      }, true, null));
      a.append(section('tq_cs', 'Chỉ số', (b) => {
        const eff = fn('character/stats', 'effectiveStat'); const defs = safe(() => C('character/statDefs').CHI_SO_STAT_DEFS, []) || [];
        b.append(kv(defs.map((d) => { const v = eff ? safe(() => eff(nv, d.stat, ctx.content), null) : null; const g = nv.chiSo?.[d.stat]; return [d.label, (num(v) ?? num(g)) + (g !== undefined && v !== null && v !== g ? '  (gốc ' + num(g) + ')' : ''), (STAT_TIP[d.stat] || '') + (g !== undefined && v !== null && v !== g ? ' Gốc là số của nhân vật, phần chênh đến từ món trên kinh mạch.' : '')]; })));
        b.append(el('div', S.sub, 'Chạm vào một dòng để xem giải thích.'));
      }, true));
      a.append(section('tq_an', 'Chỉ số ẩn', (b) => {
        const lab = Object.fromEntries((safe(() => C('character/statDefs').SCALAR_STAT_DEFS, []) || []).map((d) => [d.key, d.label]));
        b.append(kv([
          [(lab.toc_do || 'Tu luyện') + ' (từ kinh mạch)', pct(bd.toc_do), 'Phần trăm tốc độ tu luyện cộng thêm từ công pháp, pháp khí đang thông trên kinh mạch.'],
          [lab.dot_pha || 'Đột phá', pct(bd.dot_pha), 'Cộng vào tỉ lệ đột phá, từ món trên kinh mạch.'],
          [lab.khang_tam_ma || 'Kháng tâm ma', pct(bd.khang_tam_ma), 'Giảm sức tâm ma khi đột phá, từ món trên kinh mạch.'],
          [(lab.khi_huyet || 'Khí huyết') + ' (từ kinh mạch)', pct(bd.khi_huyet), 'Phần trăm khí huyết cộng thêm từ món trên kinh mạch.'],
          [lab.ho_the || 'Hộ thể', typeof sh.guard === 'number' ? num(sh.guard * 100, 1) + '%' : pct(bd.ho_the), 'Phần sát thương bị chặn khi trúng đòn. Game có trần cho chỉ số này.'],
          [lab.an_tuc || 'Liễm tức', num(bd.an_tuc), 'Thu liễm khí tức: khó bị kẻ khác phát hiện hơn.'],
          ['Linh lực', typeof sh.spiritMax === 'number' ? num(sh.spiritMax, 1) + ' (hồi ' + num(sh.spiritPerTurn, 1) + '/lượt)' : null, 'Năng lượng để ra chiêu. Mỗi lượt hồi một phần; chiêu tốn nhiều hơn mức hồi thì đánh lâu sẽ cạn.'],
          ['Pháp lực', num(sh.spellPower, 1), 'Sức mạnh của chiêu pháp thuật, tăng theo cảnh giới và món trên kinh mạch.'],
          ['Nhục thân', num(sh.bodyPower, 1), 'Sức mạnh của chiêu thể tu (đánh bằng thân thể).'],
          ['Tốc độ', num(sh.speed, 1), 'Ai cao hơn ra tay trước trong trận. Tăng theo thân pháp và cảnh giới.'],
          ['Thần thức (trận)', num(sh.sense), 'Thần thức dùng trong trận.'],
          ['Hồi phục', typeof sh.healFactor === 'number' ? '×' + num(sh.healFactor, 2) : null, 'Hệ số hồi khí huyết, tăng theo căn cốt.'],
          ['Số chiêu trận', (sh.skills || []).length || null, 'Số chiêu mang vào trận, gồm chiêu gốc và chiêu từ món trên kinh mạch.'],
        ]));
      }, false, 'Tu luyện, đột phá, kháng tâm ma, hộ thể, linh lực, pháp lực…'));
      const dps = Object.entries(run.noiChon || {}).filter(([, v]) => v && v.chuNhan === 'nguoi_choi' && v.dongPhu);
      if (dps.length) a.append(section('tq_dp', 'Động phủ và linh điền (' + dps.length + ')', (b) => {
        b.append(batTat('Tự thu khi đứng ở động phủ (lúc rảnh)', () => !!CFG.tuThu, (v2) => { CFG.tuThu = v2; }, 'Mặc định tắt. Bật thì mod tự bấm "Thu hết" của game khi bạn đứng ở động phủ, không có trận/sự kiện dở. Túi đầy thì game không thu.'));   // 4.3: 1 nút chung
        for (const [slot, v] of dps) {
          const dp = v.dongPhu; const crops = dp.linhDien || []; const ty = travelY(ctx, slot);
          const ripe = crops.filter((c) => c.chinNam <= run.nam).length;
          const kDp = 'dp_' + slot; const thu = !!OPEN[kDp + '_thu']; const c = card((thu ? '+ ' : '– ') + (v.tenMoi || placeName(ctx, slot)), (ty !== null ? diMat(ty) : '') + (dp.lastVisit ? ' · ghé lần cuối năm ' + Math.floor(dp.lastVisit) : '') + (ripe ? ' · ' + ripe + ' cây chín' : ''), ripe ? 'xanh' : null, goBtn(ctx, slot));
          const tt0 = c.firstChild && c.firstChild.querySelector(':scope > div > div'); if (tt0) { tt0.style.cursor = 'pointer'; tt0.onclick = () => { OPEN[kDp + '_thu'] = !thu; lsSet('open', OPEN); act('thu gọn động phủ'); rebuildAll(); }; }
          const lines = [];
          for (const cr of crops) { const done = cr.chinNam <= run.nam; const l = el('div', 'display:flex;gap:6px;align-items:center;' + F(13)); const ic = icon(cr.item, 22); if (ic) l.append(ic);
            l.append(el('span', 'flex:1;' + (done ? 'font-weight:700;color:' + MUC.xanh : 'color:var(--muc)'), itemName(ctx, cr.item) + (done ? ' · ĐÃ CHÍN' : ' · chín năm ' + Math.floor(cr.chinNam) + ' (còn ' + yrs(cr.chinNam - run.nam) + ')'))); lines.push(l); }
          if (!crops.length) lines.push(el('div', S.sub, 'Linh điền trống.'));
          if (ripe) { if (run.viTri === slot) lines.push(row(btn('🌾 Thu hết (' + ripe + ')', () => { const e = thuDien(ctxNow()); toast(e ? '⚠ ' + e : '🌾 Đã thu linh điền'); rebuildAll(); }, 'nut-nho'))); else lines.push(el('div', S.sub, '🌾 Có ' + ripe + ' cây chín · phải đứng ở động phủ mới thu được (luật game).')); }   // 4.3
          if (crops.length) safe(() => { const dl = (dp.formations || []).some((id) => ctx.content.items.get(id)?.tran_phap?.kieu === 'duc_linh'); if (dl) return;   // 4.3 mục 14: gợi ý trận Dục linh khi chưa bày
            const all = [...ctx.content.items.values()].filter((it) => it.loai === 'tran_ban' && it.tran_phap?.kieu === 'duc_linh').sort((p, q) => (p.pham_cap || 0) - (q.pham_cap || 0));
            const co = all.filter((it) => (nv.tuiDo?.[it.id] || 0) > 0); const pc = Math.max(0, ...crops.map((c) => ctx.content.items.get(c.item)?.pham_cap || 0));
            const nen = co[0] || all.find((it) => (it.pham_cap || 0) >= pc) || all[0]; if (!nen) return;
            lines.push(fold('dp_goiy_' + slot, '💡 Mau chín hơn', 'Chưa bày trận Dục linh', (gb) => { gb.append(el('div', S.txt, co.length ? '✓ Trong túi có ' + co.map((x) => x.ten).join(', ') + ': về động phủ, bày ở bảng Trận bàn của game. Sức trận theo phẩm cây (trận phẩm ≥ cây thì mạnh nhất).' : 'Trận Dục linh làm linh dược mau chín; sức theo phẩm cây. Hợp nhất lúc này: ' + nen.ten + ' (' + (PHAM[nen.pham_cap] || '') + ' phẩm, giá gốc ~' + num(nen.gia || 0) + ').'));
              if (!co.length) { const wn = whereBuyNode(ctx, nen.id, 2); if (wn) gb.append(wn); } })); });
          const fm = (dp.formations || []).map((id) => itemName(ctx, id)); if (fm.length) lines.push(el('div', S.sub, 'Trận bàn: ' + fm.join(', ')));
          if (dp.truyenTong?.item) lines.push(el('div', S.sub, 'Truyền tống trận: ' + itemName(ctx, dp.truyenTong.item)));
          // Kho động phủ: chứa gì, nhóm theo loại (đọc thẳng dp.kho của game)
          const khoE = Object.entries(dp.kho || {}).filter(([, k]) => Number(k) > 0); const tong = khoE.reduce((x, [, y]) => x + Number(y), 0);
          if (khoE.length) { const nhomK = new Map(); for (const [id, k] of khoE) { const lo = safe(() => loaiName(ctx.content.items.get(id)?.loai), '') || 'Khác'; if (!nhomK.has(lo)) nhomK.set(lo, []); nhomK.get(lo).push([id, Number(k)]); }
            lines.push(fold('dp_kho_' + slot, '📦 Kho: ' + tong + ' món · ' + khoE.length + ' loại', [...nhomK.keys()].slice(0, 4).join(', '), (kb) => {
              for (const [lo, arr] of nhomK) { kb.append(el('div', 'font-weight:700;margin-top:3px;' + F(12.5), lo + ' (' + arr.length + ')'));
                for (const [id, k] of arr.sort((x, y) => (ctx.content.items.get(y[0])?.pham_cap || 0) - (ctx.content.items.get(x[0])?.pham_cap || 0))) { const r = el('div', 'display:flex;gap:6px;align-items:center;' + F(13)); const ic = icon(id, 22); if (ic) r.append(ic); r.append(el('span', 'flex:1;min-width:0', itemName(ctx, id) + ' ×' + k)); kb.append(r); } } })); }
          else lines.push(el('div', S.sub, '📦 Kho trống.'));
          const nc = safe(() => fn('progress/dong_phu', 'upgradeCost')(ctx.content, dp), null); if (nc && nc.cost) lines.push(el('div', S.sub, '⬆ Nâng động phủ: ' + num(nc.cost) + ' linh thạch' + (nc.realm ? ', cần ' + realmName(nc.realm, 0).replace(/ Sơ kỳ$/, '') : '') + (nc.add ? ', thêm ' + nc.add + ' chỗ' : '') + '. Làm ở động phủ.'));
          if (!thu) c.append(...lines); c.setAttribute('data-tip', 'Linh điền chín thì về động phủ để thu. Trận bàn đặt trong động phủ giúp tu luyện hoặc bảo vệ; truyền tống trận cho phép dịch chuyển về đây.');
          b.append(c);
        }
      }, true, 'Linh dược chín lúc nào, trận bàn, kho, không cần về tận nơi'));
      const warn = buildShield(ctx).filter((x) => x.ten !== 'Sắp tới hẹn' && x.ten !== 'Món đang canh' && x.muc !== 'xanh');
      if (warn.length) a.append(section('tq_khien', '⚠ Cần chú ý (' + warn.length + ')', (b) => { for (const x of warn) b.append(card(x.ten, x.text, x.muc, goBtn(ctx, x.slot))); }, true, 'Thọ, thương thế, kẻ thù ở gần'));
      else { const ok = line('✓ Chưa có gì đáng lo: thọ đủ, không bị thương, không kẻ thù nào ở gần (≤ 1 năm đường).', null, MUC.xanh); ok.setAttribute('data-tip', 'Mod kiểm thọ, thương thế và vị trí thật của kẻ thù còn sống. Có chuyện là mục ⚠ Cần chú ý hiện lên ở đây.'); a.append(ok); }
      if (FEED.length) a.append(section('tq_tin', 'Tin mới (' + FEED.length + ')', (b) => {
        for (const f of FEED.slice(0, 20)) b.append(el('div', S.txt, '· ' + f.t + (f.nam ? ' (năm ' + Math.floor(f.nam) + ')' : '')));
      }, true));
    },
    /*@HET v_tq*/
    /*@KHOI v_canh v1*/
    canh(a, ctx, again) {
      const nam0 = ctx.run.nam;
      const q = input('🔍 Tìm món (vd: hang ma kim) rồi bấm Canh', lsGet('cq', ''));
      const sug = el('div', 'display:grid;grid-template-columns:minmax(0,1fr);gap:4px');
      const drawSug = () => {
        lsSet('cq', q.value); sug.replaceChildren(); const hits = findItems(ctx, q.value, 10).sort((x, y) => CFG.watch.includes(y.id) - CFG.watch.includes(x.id));
        if (norm(q.value).length >= 2 && !hits.length) sug.append(el('div', S.sub, 'Không thấy món nào.'));
        for (const it of hits) {
          const on = CFG.watch.includes(it.id);
          const c = card(it.ten, [PHAM[it.pham_cap], loaiName(it.loai)].filter(Boolean).join(' · ') + ' · chạm để xem nguồn', null,
            btn(on ? '✓ Đang canh · bỏ' : '＋ Canh', () => { toggleWatch(it.id, it.ten); again(); }, on ? 'nut-phu' : 'nut-chinh'), icon(it.id, 30));
          c.style.cursor = 'pointer';
          c.onclick = () => { if (c._open) { c._open.remove(); c._open = null; return; } const d = el('div', 'display:grid;gap:3px;margin-top:4px'); if (it.mo_ta) d.append(el('div', S.sub, it.mo_ta));
            const kinds = [...new Set((srcMap(ctx).get(it.id) || []).map((x) => SOURCE_LABEL[x.kind] || x.kind))]; d.append(el('div', S.txt, 'Nguồn: ' + (kinds.join(', ') || 'chưa rõ'))); c.append(d); c._open = d; };
          sug.append(c);
        }
      };
      let qt = null; q.oninput = () => { clearTimeout(qt); qt = setTimeout(() => safe(drawSug), 250); };
      // 4.1: tìm món ở ô Tìm chung phía trên, chạm ☆ là canh (ô riêng cũ chỉ còn khi chưa có ô chung)
      if (CFG.nhom !== 'tim') { a.append(q, sug); drawSug(); }
      if (!CFG.watch.length) { a.append(el('div', S.sub, 'Chưa canh món nào · vào mục 🔍 Tìm, chạm ☆ ở món muốn canh. Mèo báo trước kỳ đấu giá ' + HORIZON + ' năm, báo khi quái / sự kiện mang món xuất hiện 🐾'), row(btn('🔍 Sang mục Tìm', () => { for (const l of [...LIVE]) safe(() => l.open && l.open('tim', 'tk')); }, 'nut-nho'))); return; }
      a.append(el('div', S.h, 'Đang canh (' + CFG.watch.length + ')'));
      const prog = el('div', S.sub);
      const upd = () => { prog.textContent = AUC.busy ? 'Đang tính đấu giá… ' + AUC.done + '/' + AUC.total : AUC.total ? 'Đã tính ' + AUC.total + ' kỳ đấu giá (năm ' + Math.floor(AUC.at) + ').' : 'Chưa tính đấu giá.'; };
      a.append(prog, row(btn('Tính lại đấu giá', () => { AUC.cache.clear(); scanAuctions(upd).then(() => { upd(); again(); }); }, 'nut-chinh')));
      upd();
      if (!AUC.busy && AUC.sig !== watchSig()) scanAuctions(upd).then(() => { if (AUC.sig === watchSig()) again(); });
      if (!srcReady(ctx)) { a.append(el('div', S.sub, '⏳ Đang tra nguồn các món lần đầu (vài giây trên máy yếu)…')); srcWarm(again); }
      const ah = auctionHits(ctx); const nh = nodeHits(ctx); const srcs = srcReady(ctx) || new Map(); let WI0 = null;
      const soon = (id) => { if (nh.some((h) => h.id === id && h.chac)) return -1; const m = ah.filter((h) => h.id === id).map((h) => h.nam); return m.length ? Math.min(...m) : 1e9; };
      const order = CFG.watch.map((id, i) => ({ id, i, s: soon(id) })).sort((x, y) => x.s - y.s || x.i - y.i);
      const moiT = notiList().filter((x) => !x.seen && notiShow(x) && x.lv === 'do' && (x.loai === 'canh_co' || x.loai === 'canh_dg')).map((x) => x.t + ' ' + x.s + ' ' + x.k); const moi = { has: (id) => moiT.some((t) => t.includes(id) || t.includes(itemName(ctx, id))) };
      const bar = row(btn('Thu gọn hết', () => { for (const id of CFG.watch) OPEN['cd_' + id] = false; lsSet('open', OPEN); again(); }, 'nut-nho'), btn('Mở hết', () => { for (const id of CFG.watch) OPEN['cd_' + id] = true; lsSet('open', OPEN); again(); }, 'nut-nho')); bar.style.justifyContent = 'flex-end'; a.append(bar);
      for (const { id, s: sn } of order) {
        const mine = ah.filter((h) => h.id === id); const nodesAll = nh.filter((h) => h.id === id); const nodes = nodesAll.filter((h) => h.chac); const hiem = nodesAll.filter((h) => !h.chac); const wbt = whereBuyText(ctx, id); if (!wbt && !SHOP.idx) buildShopIndex(ctx, again);
        const d0 = sn < 0 ? -1 : sn - ctx.run.nam; const hot = sn < 0 || d0 <= REMIND; const mo = mine.find((h) => h.nam <= ctx.run.nam);
        const tt = nodes.length ? 'Đang có' : mo ? 'Đang mở đấu giá' : mine.length ? 'còn ' + yrs(mine[0].nam - ctx.run.nam) + ' nữa' : wbt ? 'Đang bán' : AUC.busy ? 'Đang tính…' : 'Chưa thấy trong ' + HORIZON + ' năm tới';
        const key = 'cd_' + id; const isOpen = () => (key in OPEN ? OPEN[key] : hot);
        const c = el('div', S.card + ';padding:6px 8px;gap:4px' + (hot ? ';border-left:4px solid ' + MUC.do : d0 <= 3 && sn < 1e9 ? ';border-left:4px solid ' + MUC.vang : ''));
        const h = el('div', 'display:flex;gap:7px;align-items:center;cursor:pointer;min-width:0'); const sign = el('span', 'flex:0 0 22px;height:22px;display:grid;place-items:center;border:1px solid var(--vien-muc);color:var(--chu-do,#7a1f1a);font-weight:700;background:rgba(255,255,255,.4);' + F(15));
        h.append(sign); if (hot) { const bang = el('span', 'flex:0 0 26px;height:26px;border-radius:50%;background:#c0221a;color:#fff;display:grid;place-items:center;font:900 18px/1 Georgia,serif;box-shadow:0 0 0 2px #f4ecd8,0 0 7px rgba(192,34,26,.7)', '!'); if (moi.has(id)) bang.className = 'htt-lac'; h.append(bang); }
        const ic = icon(id, 26); if (ic) h.append(ic);
        h.append(el('span', 'flex:1;min-width:0;font-weight:700;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;' + F(13.5), itemName(ctx, id)), el('span', 'flex:0 1 auto;text-align:right;' + F(12) + (hot ? ';font-weight:700;color:' + MUC.do : ';color:var(--muc-nhat)'), tt));
        const body = el('div', 'display:grid;gap:3px');
        const draw = () => { sign.textContent = isOpen() ? '–' : '+'; body.replaceChildren(); body.style.display = isOpen() ? 'grid' : 'none'; if (!isOpen()) return;
          for (const x of nodes) { const ty = travelY(ctx, x.slot); body.append(line('● ' + x.why + ' ở ' + placeName(ctx, x.slot) + (x.het ? ' · ' + (conNua(x.het, ctx.run.nam, 'biến mất') || 'sắp biến mất') : '') + (ty !== null ? ' · ' + diMat(ty) : ''), goBtn(ctx, x.slot), MUC.do)); }
          for (const x of hiem.slice(0, 3)) { const ty = travelY(ctx, x.slot); body.append(line('· ' + x.why + ' ở ' + placeName(ctx, x.slot) + (ty !== null ? ' · ' + diMat(ty) : '') + ' · rất ít khi ra, đừng đi riêng vì món này', null, 'var(--muc-nhat,#8a7a66)')); }   // 4.3: nguồn hiếm ghi xám, không báo
          safe(() => { const w0 = (WI0 || (WI0 = watchIndex(ctx))).get(id); if (w0 && w0.chung && !w0.enemies.size && !w0.encs.size && !w0.enemiesHiem.size && !w0.encsHiem.size && !nodes.length) body.append(el('div', S.sub, '⚠️ Món này chủ yếu rơi rất hiếm từ bảng rơi chung của nhiều loại quái (cả trăm loại), không có chỗ cố định. Đừng đi riêng để săn; gặp thì đánh, hoặc chờ tiệm / đấu giá.')); });
          for (const x of mine.slice(0, 6)) { const ty = travelY(ctx, x.slot); body.append(line('● ' + (x.kind === 'dai_hoi' ? 'Đại hội đấu giá' : 'Đấu giá') + ' ở ' + placeName(ctx, x.slot) + ': ' + (x.nam <= ctx.run.nam ? 'đang mở, còn ' + yrs(x.nam + 1 - ctx.run.nam) + ' nữa đóng' : conNua(x.nam, ctx.run.nam, 'mở')) + (ty !== null ? ' · ' + diMat(ty) : ''), goBtn(ctx, x.slot), x.nam - ctx.run.nam <= REMIND ? MUC.do : null)); }
          if (wbt) { const wn = whereBuyNode(ctx, id, 3); if (wn) { wn.setAttribute('data-tip', 'Kệ hàng hiện tại của các tiệm ở nơi bạn đã khám phá, đọc bằng đúng hàm của game. Gần nhất lên đầu, bấm 📍 Đi tới. Tiệm làm mới kệ theo kỳ.\n' + GRADE_RULE(ctx.content.items.get(id))); body.append(wn); } }
          if (!mine.length && !nodes.length && !wbt) body.append(el('div', S.sub, AUC.busy ? 'Đang tính…' : 'Chưa thấy đấu giá nào có món này trong ' + HORIZON + ' năm tới. Nguồn khác: ' + ([...new Set((srcs.get(id) || []).map((x) => SOURCE_LABEL[x.kind] || x.kind))].join(', ') || 'không rõ') + '.'));
          safe(() => noiSan(ctx, id, body, srcs));   // 4.3
          const it0 = ctx.content.items.get(id); if (it0 && it0.gia) body.append(el('div', S.sub, '💰 Giá gốc ~' + num(it0.gia) + ' linh thạch (đấu giá thường cao hơn) · đang có ' + num(ctx.run.nhanVat.linhThach || 0) + (Number(ctx.run.nhanVat.linhThach || 0) < it0.gia ? ' · chưa đủ tiền' : '')));
          if (mo && mine.length > 1) { const ke = mine.find((h) => h.nam > ctx.run.nam); if (ke) body.append(el('div', S.sub, 'Lỡ phiên này thì phiên kế: ' + placeName(ctx, ke.slot) + ', còn ' + yrs(ke.nam - ctx.run.nam) + ' nữa (năm ' + Math.floor(ke.nam) + ').')); }
          const r2 = row(btn('Bỏ canh', () => { toggleWatch(id, itemName(ctx, id)); again(); }, 'nut-nho')); r2.style.justifyContent = 'flex-end'; body.append(r2); };
        h.onclick = (e) => { if (e.target.closest && e.target.closest('.htt-ic')) return; OPEN[key] = !isOpen(); lsSet('open', OPEN); draw(); };
        c.append(h, body); draw(); a.append(c);
      }
      // Gợi ý nên canh: món giúp đột phá cảnh giới kế (đọc trường dot_pha trong dữ liệu món của game), chưa có, chưa canh
      { const nvS = ctx.run.nhanVat; const ke = nvS.canhGioi + 1; const goi = [];
        for (const [id, it] of ctx.content.items) { const dp = it.dot_pha; if (!dp || CFG.watch.includes(id) || (nvS.tuiDo?.[id] || 0) > 0) continue;
          const hop = dp.canh_gioi === ke || (dp.pham && (dp.canh_gioi_toi_da ?? 99) >= ke && (it.canh_gioi ?? 0) <= nvS.canhGioi); if (hop) goi.push(it); }
        if (goi.length) a.append(fold('cd_goi', '💡 Gợi ý nên canh (' + goi.length + ')', 'Món giúp đột phá lên ' + (realmName(ke, 0) || '').replace(/ Sơ kỳ$/, '') + ' mà bạn chưa có', (b) => {
          for (const it of goi.slice(0, 12)) { const dp = it.dot_pha; b.append(card(it.ten, (dp.ti_le ? '+' + Math.round(dp.ti_le * 100) + '% tỉ lệ đột phá' : '') + (dp.pham ? 'phẩm chất cảnh giới +' + dp.pham : '') + (dp.tam_ma ? ' · tâm ma ' + dp.tam_ma : '') + (it.gia ? ' · giá gốc ~' + num(it.gia) : ''), null, btn('＋ Canh', () => { toggleWatch(it.id, it.ten); again(); }, 'nut-chinh'), icon(it.id, 28))); } })); }
      a.append(el('div', S.sub + ';font-style:italic', 'Cách ghi thời gian: "còn X năm Y tháng nữa" · dưới 1 năm ghi theo tháng · luôn kèm năm cụ thể trong ngoặc.'));
      a.append(el('div', S.sub, 'Đấu giá là dự kiến theo cách game tạo danh mục; thế giới đổi lớn (chiến tranh, nơi bị diệt) có thể lệch.'));
    },
    /*@HET v_canh*/
    /*@KHOI v_dibao v1*/
    dibao(a, ctx, again) {
      safe(() => nhacDau(a, ctx, 'db'));
      const rows = buildRelics(ctx); const nam = ctx.run.nam; const nv = ctx.run.nhanVat;
      const nHave = rows.filter((r) => r.have || r.held).length; const nPast = rows.filter((r) => r.past).length;
      const ST_COLOR = { dang_mo: 'xanh', cho_san: 'xanh', chac: 'xanh', dem: 'vang', hoi: 'vang', chua_ghe: null, khoa: 'vang' };
      const ICO = { dang_mo: '🟢', cho_san: '🟢', chac: '🟢', dem: '⏳', hoi: '⏳', chua_ghe: '⚪', khoa: '🔒' };
      safe(() => { // 4.3: điều kiện chung + nơi sắp có (≤ 3 năm)
        const gates = {}; for (const es of relicSources(ctx).values()) { const gs = es.map((x) => (Array.isArray(x.tags?.canh_gioi) ? x.tags.canh_gioi[0] : 0)); const g = Math.min(...gs); if (g > 0) gates[g] = (gates[g] || 0) + 1; }
        const dk = Object.keys(gates).sort((p, q) => p - q).map((g) => realmName(+g, 0).replace(/ Sơ kỳ$/, '') + ' (' + gates[g] + ' món)').join(' · ');
        const sap = []; for (const r of rows) if (!(r.have || r.held)) for (const p of r.places) if (p.when !== null && p.when !== undefined && p.when - nam <= 3 && p.st !== 'khoa') sap.push({ r, p });
        sap.sort((x, y) => x.p.when - y.p.when);
        a.append(card('📜 Điều kiện dị bảo', (dk ? 'Cảnh giới tối thiểu: ' + dk + '\n' : '') + 'Mỗi nơi chờ đủ ' + (Number(C('balance/encounter').RELIC_WAIT_GUARANTEE) || 300) + ' năm kể từ lần đầu ghé là chắc xuất hiện.' + (sap.length ? '\nSắp có: ' + sap.slice(0, 4).map((x) => x.r.ten + ' · ' + placeName(ctx, x.p.slot) + ' (' + (x.p.when <= nam ? 'ghé là chắc có' : 'còn ' + yrs(x.p.when - nam)) + ')').join('; ') : ''))); });
      const OK = (p) => ['dang_mo', 'cho_san', 'chac'].includes(p.st);
      const loc = el('select', 'padding:6px;' + F(13));
      for (const [v, l] of [['tat', 'Tất cả (' + rows.length + ')'], ['xanh', '🟢 Đủ điều kiện'], ['chua', 'Chưa có kiếp này (' + (rows.length - nHave) + ')'], ['co', 'Đã có (' + nHave + ')']]) { const o = el('option', null, l); o.value = v; loc.append(o); }
      loc.value = lsGet('dbloc2', 'tat');
      const list = el('div', 'display:grid;grid-template-columns:minmax(0,1fr);gap:5px');
      const draw = () => {
        lsSet('dbloc2', loc.value); list.replaceChildren();
        const pick = rows.filter((r) => loc.value === 'tat' || (loc.value === 'co' ? (r.have || r.held) : loc.value === 'chua' ? !(r.have || r.held) : !(r.have || r.held) && r.places.some(OK)));
        if (!pick.length) list.append(el('div', S.sub, 'Không có.'));
        for (const r of pick) {
          const owned = r.have || r.held;
          const tags = [owned ? '(đã có)' : '', r.past && !owned ? '(có ở kiếp trước)' : '', r.carry ? '(mang qua kiếp)' : ''].filter(Boolean).join(' ');
          const okP = r.places.filter(OK); const soon = r.places.filter((p) => p.when).sort((x, y) => x.when - y.when)[0];
          const sum = owned ? '✓ ' + (r.held ? 'Đang giữ' : 'Đã lấy kiếp này') : okP.length ? '🟢 Đủ điều kiện ở ' + okP.length + ' nơi'
            : soon ? '⏳ ' + (soon.when > nam ? 'Còn ' + yrs(soon.when - nam) + ' nữa chắc chắn có (năm ' + Math.floor(soon.when) + ')' : 'Đủ năm chờ từ năm ' + Math.floor(soon.when))
              : r.places.length ? ICO[r.places[0].st] + ' ' + r.places[0].text.split(/[:;(]/)[0] : 'Rơi từ boss / ngẫu nhiên';
          const sec = section('db_' + r.id, r.ten + (tags ? ' ' + tags : ''), (b) => {
            b.append(el('div', S.sub, [PHAM[r.it.pham_cap], loaiName(r.it.loai), r.it.canh_gioi !== undefined ? 'dùng từ ' + realmName(r.it.canh_gioi, 0).replace(/ Sơ kỳ$/, '') : '', r.theoKiep ? 'theo được qua kiếp' : ''].filter(Boolean).join(' · ')));
            if (r.it.mo_ta) b.append(el('div', S.txt, r.it.mo_ta));
            if (r.goi_y) b.append(el('div', S.sub, 'Gợi ý: ' + r.goi_y));
            if (owned) b.append(el('div', S.sub, 'Đã lấy dị bảo này thì game không cho gặp lại nơi / boss của nó trong kiếp này.'));
            for (const p of r.places) {
              const show = p.known || (CFG.heLo && p.st !== 'khoa'); /* 4.3.1: chỉ hiện cái vừa sức */ const up = p.st === 'dang_mo' || p.st === 'cho_san';
              const c = el('div', S.card + ';border-left:4px solid ' + (up ? MUC.xanh : '#9a948a'));
              const head = el('div', 'display:flex;gap:6px;align-items:flex-start'); const body = el('div', 'flex:1 1 auto;min-width:0;display:grid;gap:2px');
              body.append(el('div', F(13) + ';font-weight:700;color:' + (up ? MUC.xanh : '#7d776d'), (up ? '● ĐÃ XUẤT HIỆN · ' : '○ Chưa xuất hiện · ') + (show ? placeName(ctx, p.slot) : 'Nơi chưa khám phá')),
                el('div', S.txt, (p.encTen ? p.encTen + ': ' : '') + p.text));
              head.append(body);
              const ty = travelY(ctx, p.slot); if (ty !== null && ty !== undefined) body.append(el('div', S.sub, diMat(ty)));
              const g = goBtn(ctx, p.slot); if (g) head.append(g); else head.append(el('span', S.sub + ';flex:0 0 auto', 'chưa mở đường'));
              c.append(head); b.append(c);
            }
            if (!r.places.length) {
              const bosses = []; if (!srcReady(ctx)) srcWarm(again); for (const x of (srcReady(ctx) || new Map()).get(r.id) || []) for (const id of String(x.from || '').match(/enemy\.[a-z0-9_]+/g) || []) { const en = ctx.content.enemies.get(id); if (en && !bosses.some((y) => y.id === id)) bosses.push(en); }
              if (bosses.length) for (const en of bosses.slice(0, 6)) b.append(card('Boss: ' + en.ten, realmName(en.canh_gioi || 0, en.tieu_canh_gioi || 0) + ((en.canh_gioi || 0) <= nv.canhGioi ? ' · bạn đã đủ cảnh giới' : ' · cảnh giới cao hơn bạn'), (en.canh_gioi || 0) <= nv.canhGioi ? 'xanh' : 'vang'));
              else b.append(el('div', S.txt, 'Không có nơi cố định: ra ngẫu nhiên qua sự kiện dị bảo (xem cuối danh sách).'));
            }
          }, false, sum, icon(r.id, 30));
          if (!owned && okP.length) sec.style.borderLeft = '4px solid ' + MUC.xanh;
          list.append(sec);
        }
      };
      loc.onchange = () => safe(draw);
      a.append(el('div', S.sub, nHave + '/' + rows.length + ' dị bảo có trong kiếp này · ' + nPast + ' từng có qua các kiếp.'), loc, list);
      a.append(section('db_rnd', 'Sự kiện dị bảo ngẫu nhiên', (b) => {
        for (const x of randomRelicEvents(ctx)) { const ok = !x.node && x.cd <= 0 && (!Array.isArray(x.gate) || (nv.canhGioi >= x.gate[0] && nv.canhGioi <= x.gate[1]));
          b.append(card(x.e.ten, 'Nơi: ' + (x.noi || '?') + (x.dh ? ' · địa hình ' + x.dh : '') + (Array.isArray(x.gate) ? ' · ' + realmName(x.gate[0], 0).replace(/ Sơ kỳ$/, '') + ' → ' + realmName(x.gate[1], 0).replace(/ Sơ kỳ$/, '') : '') + (x.node ? ' · ĐANG MỞ' : x.cd > 0 ? ' · hồi còn ' + yrs(x.cd) : ok ? ' · đủ điều kiện' : ' · chưa đủ cảnh giới'), x.node || ok ? 'xanh' : null, x.node ? goBtn(ctx, x.node.slot) : null)); }
      }, false, 'Không có nơi cố định, ra theo địa hình và cảnh giới'));
      draw();
    },
    /*@HET v_dibao*/
    /*@KHOI v_nm v1*/
    nm(a, ctx, again) {
      const groups = buildPeople(ctx); const nv = ctx.run.nhanVat; const nam = ctx.run.nam;
      const NEAR = ['dao_lu', 'con', 'chau', 'tri_ky', 'ket_nghia', 'bang_huu', 'su_phu', 'de_tu'];
      const VIEN = { dao_lu: '#c2557a', con: '#3d8a4a', chau: '#3d8a4a', tri_ky: '#3a6ea5', ket_nghia: '#3a6ea5', bang_huu: '#3a6ea5', su_phu: '#a77a2b', de_tu: '#a77a2b', quen_biet: '#9b9384' };   // viền theo quan hệ
      const all = [...groups.values()].flat();
      groups.set('_than', all.filter((p) => NEAR.includes(p.n.danhPhan))); groups.set('_thu', all.filter((p) => BAD.has(p.n.danhPhan))); groups.set('_all', all);
      const loc = fn('character/npc_place', 'npcLocation'); const ap = C('character/appearance');
      const PRI = Object.fromEntries(DANH_PHAN.map((d, i) => [d[0], i]));
      const face = (id, n) => safe(() => { const age = Math.floor((n.song === false ? (n.namMat ?? nam) : nam) - n.namSinh); const key = ap.npcFaceKey ? ap.npcFaceKey(id, n) : (n.faceKey ?? id);
        return TT.assets.npcFace(key, n.gioiTinh, ap.npcFaceAge ? ap.npcFaceAge(n, age) : age, n.danhPhan, ap.npcFaceGroup ? ap.npcFaceGroup(n, age) : n.faceGroup); }, null);
      const pic = (id, n, dead) => { const w = el('span', 'flex:0 0 52px;width:52px;height:52px;border-radius:6px;overflow:hidden;border:1px solid var(--vien-muc);background:var(--nen-hud);display:grid;place-items:center;font-weight:700;color:var(--chu-do,#7a1f1a);' + F(20), String(n.ten || '?').trim().split(/\s+/).pop().charAt(0).toUpperCase());
        const u = face(id, n); if (u) { const im = el('img', 'width:100%;height:100%;object-fit:cover;object-position:top' + (dead ? ';filter:grayscale(1);opacity:.6' : '')); im.alt = ''; im.decoding = 'async'; im.loading = 'lazy'; im.draggable = false;
          im.onload = () => { for (const k of [...w.childNodes]) if (k !== im) k.remove(); }; im.onerror = () => im.remove(); im.src = u; w.append(im); } return w; };   // có ảnh thì chỉ còn ảnh (ảnh của game hoặc mod avatar đang cài)
      const drawGroup = (gk, list, q) => {
        list.replaceChildren(); const nq = norm(q.value);
        let arr = (groups.get(gk) || []).filter((p) => !nq || khopTen(p.n.ten, nq));
        const info = arr.map((p) => { const dead = p.n.song === false; const real = CFG.dinhVi && !dead && loc ? safe(() => loc(ctx, p.n), null) : null; const ri = relInfo(p.id);
          const slot = real || ri?.place?.slot || null; const ty = slot && !dead ? travelY(ctx, slot) : null; return { ...p, dead, real, ri, slot, ty }; });
        info.sort((x, y) => (x.dead - y.dead) || ((PRI[x.n.danhPhan] ?? 99) - (PRI[y.n.danhPhan] ?? 99)) || ((x.ty ?? 1e9) - (y.ty ?? 1e9)));
        const GH = list._n || LIMIT; for (const p of info.slice(0, GH)) { const n = p.n;
          const lab = (DANH_PHAN.find((d) => d[0] === n.danhPhan) || [0, n.danhPhan])[1]; const bad = BAD.has(n.danhPhan);
          const cl = fn('kernel/realms', 'chienLuc'); const ratio = cl ? safe(() => cl(n.canhGioi || 0, n.tieuCanhGioi || 0) / cl(nv.canhGioi, nv.tieuCanhGioi), 1) : null;
          const diff = ratio !== null ? (ratio >= (cl(1, 0) / cl(0, 0)) ? 1 : ratio > 1.05 ? 0.5 : ratio >= 0.95 ? 0 : -1) : (n.canhGioi || 0) - nv.canhGioi; const muc = p.dead ? null : bad ? (diff >= 1 ? 'tim' : diff >= 0 ? 'do' : 'vang') : 'xanh';
          const age = Math.floor((p.dead ? (n.namMat ?? nam) : nam) - n.namSinh);
          const kil = p.dead && n.killedBy ? (n.killedBy === 'nguoi_choi' ? 'bạn' : ctx.run.npc?.[n.killedBy]?.ten) : null;
          const where = p.dead ? 'Đã mất' + (n.namMat ? ' năm ' + Math.floor(n.namMat) : '') + (kil ? ' · bị ' + kil + ' giết' : '') : p.slot ? (p.ty === 0 ? '📍 Ở ngay chỗ bạn' : '📍 ' + placeName(ctx, p.slot) + (p.ty !== null ? ' · cách ' + yrs(p.ty) : '')) : 'Không rõ ở đâu';
          const hcT = !p.dead && !bad ? '\nHảo cảm ' + Math.round(n.haoCam || 0) + (NEAR.includes(n.danhPhan) ? (() => { const gc = safe(() => G().giftChoices && G().giftChoices(p.id), null); const gl = Array.isArray(gc) ? gc.map((x) => (typeof x === 'string' ? itemName(ctx, x) : x && (x.ten || (x.id && itemName(ctx, x.id))))).filter(Boolean).slice(0, 3) : []; return gl.length ? ' · quà hợp: ' + gl.join(', ') : ''; })() : '') : '';
          const txt = realmName(n.canhGioi, n.tieuCanhGioi) + (diff >= 1 ? ' (mạnh hơn bạn rất nhiều)' : diff > 0 ? ' (mạnh hơn bạn)' : diff < 0 ? ' (yếu hơn bạn)' : ' (ngang bạn)') + ' · ' + age + ' tuổi\n' + where + (p.dead || !bad ? '' : ' · hảo cảm ' + Math.round(n.haoCam || 0));
          const tip = lab + ' ' + n.ten + '.\nGame ghi: ' + (p.ri?.lastSeen || 'chưa rõ') + (p.real ? '\nVị trí hiện tại lấy thẳng từ dữ liệu game đang chạy (tắt ở Cài đặt nếu muốn giữ bí ẩn).' : '') + (bad ? '\nMàu tính theo chiến lực của game (cả đại lẫn tiểu cảnh giới): 🟣 mạnh hơn bạn cỡ một đại cảnh giới trở lên, 🔴 ngang hoặc mạnh hơn chút, 🟡 yếu hơn. Tránh hoặc chuẩn bị kỹ.' : '');
          const c = card(n.ten + (gk.startsWith('_') ? ' · ' + lab : ''), txt + hcT, bad ? muc : null, p.dead ? (() => { const kn = n.killedBy && n.killedBy !== 'nguoi_choi' && ctx.run.npc?.[n.killedBy]; if (!kn || kn.song === false) return null; const ks = (CFG.dinhVi && loc ? safe(() => loc(ctx, kn), null) : null) || relInfo(n.killedBy)?.place?.slot; return ks ? goBtn(ctx, ks) : null; })() : goBtn(ctx, p.slot), pic(p.id, n, p.dead), tip);
          if (!bad && VIEN[n.danhPhan]) { c.style.border = '1.5px solid ' + VIEN[n.danhPhan]; c.style.borderLeftWidth = '5px'; if (p.dead) c.style.opacity = '.7'; }
          const t0 = c.firstChild && c.firstChild.querySelector(':scope > div > div'); if (t0) t0.style.fontSize = 'calc(14.5px * var(--co-chu,1))';
          list.append(c); }
        if (!info.length) list.append(el('div', S.sub, nq ? 'Không thấy ai tên như vậy.' : 'Chưa có ai trong nhóm này.'));
        if (info.length > GH) list.append(btn('Xem thêm ' + Math.min(LIMIT, info.length - GH) + ' người (còn ' + (info.length - GH) + ')', () => { list._n = GH + LIMIT; drawGroup(gk, list, q); }, 'nut-phu'));
      };
      // 👪 Gia đình, cầu tự: đúng conceiveChance / conceiveBlock của game
      { const FA = C('character/family'); const dl = all.filter((p) => p.n.danhPhan === 'dao_lu' && p.n.song !== false); const con = all.filter((p) => (p.n.danhPhan === 'con' || p.n.danhPhan === 'chau'));
        if (dl.length && FA.conceiveChance) a.append(section('nm_gd', '👪 Gia đình ' + con.filter((p) => p.n.song !== false).length, (g) => {
          for (const p of dl) { const ch = safe(() => FA.conceiveChance(ctx, p.n), null); const blk = safe(() => FA.conceiveBlock(ctx, p.id), null);
            const ke = safe(() => FA.conceiveChance({ ...ctx, run: { ...ctx.run, nhanVat: { ...nv, canhGioi: Math.max(nv.canhGioi, p.n.canhGioi || 0) + 1 } } }, { ...p.n, canhGioi: Math.max(nv.canhGioi, p.n.canhGioi || 0) + 1 }), null);
            g.append(el('div', S.txt, '· ' + p.n.ten + ': cầu tự ' + (typeof ch === 'number' ? Math.round(ch * 100) + '%/lần' : '?') + (blk ? ' · chưa được: ' + blk : ' · làm được ngay ở đây') + (typeof ke === 'number' && typeof ch === 'number' && ke < ch ? ' · lên cảnh giới kế chỉ còn ' + Math.round(ke * 100) + '%' : ''))); }
          g.append(el('div', S.sub, (con.length ? '' : 'Chưa có con. ') + 'Cảnh giới càng cao càng khó có con (đúng luật game), muốn giữ dòng dõi thì nên cầu tự sớm. Cầu tự ở bảng Nhân mạch của game, khi đứng cùng chỗ với đạo lữ.')); }, false)); }
      const order = [['_than', 'Thân cận'], ['_thu', 'Kẻ địch']].concat(DANH_PHAN.filter(([k]) => groups.has(k)), [...groups.keys()].filter((k) => !k.startsWith('_') && !DANH_PHAN.some((d) => d[0] === k)).map((k) => [k, k]), [['_all', 'Tất cả']]);
      for (const [gk, lab] of order) { const n0 = (groups.get(gk) || []).length; if (!n0) continue;
        a.append(section('nm_' + gk, lab + ' ' + n0, (b) => { const q = input('🔍 Tìm theo tên…', ''); const list = el('div', 'display:grid;grid-template-columns:minmax(0,1fr);gap:5px'); list.className = 'htt-list2'; let qt = null;
          q.oninput = () => { clearTimeout(qt); qt = setTimeout(() => safe(() => drawGroup(gk, list, q)), 250); }; if (n0 > 8) b.append(q); b.append(list); drawGroup(gk, list, q); }, false)); }
      if (!all.length) a.append(el('div', S.sub, 'Chưa quen ai. Gặp gỡ, kết giao trên đường tu sẽ hiện ở đây.'));
    },
    /*@HET v_nm*/
    /*@KHOI v_bk v1*/
    bk(a, ctx, again) {
      if (!CFG.dungLT) { CFG.dungLT = true; saveCfg(); }
      const run = ctx.run; const nv = run.nhanVat;
      const realm = safe(() => fn('kernel/realms', 'canhGioi')(nv.canhGioi), null) || {};
      const next = safe(() => fn('kernel/realms', 'canhGioi')(nv.canhGioi + 1), null);
      const max = safe(() => fn('character/character', 'thoNguyenToiDa')(nv), null); const con = max ? max - nv.tuoi : null;
      const dp = safe(() => TT.game.chuanBiDotPha({ dan: [], thieuDot: 0 }), null);
      const eff = (k) => safe(() => fn('character/stats', 'effectiveStat')(nv, k, ctx.content), nv.chiSo?.[k]);
      goalBlock(a, ctx, dp, next, max);
      const tips = [];
      const lt = nv.linhThach || 0;
      if (lt < 500) tips.push(['vang', 'Linh thạch ít: ' + num(lt), 'Kiếm thêm: bán đồ dư ở phường thị, nhận việc treo thưởng vừa sức, nhận bổng lộc tông môn. Giữ lại một phần cho bế quan và đan đột phá.']);
      if (!run.tongMon && nv.canhGioi >= 1) tips.push(['vang', 'Chưa vào tông môn', 'Vào tông môn để có bổng lộc, chỗ tu luyện và người chỉ dạy. Xem thẻ Lịch → Tông môn để biết nơi đang nhận đệ tử.']);
      if (tips.length) { a.append(el('div', S.h, 'Việc khác nên làm')); for (const [m, t, x] of tips) a.append(card(t, x, m)); }
      else a.append(line('✓ Linh thạch đủ dùng' + (run.tongMon ? ', đã có tông môn' : '') + '.', null, MUC.xanh));
      const LC = [...(ctx.content.linhCan?.values?.() || [])].sort((x, y) => (y.toc_do || 0) - (x.toc_do || 0));
      const GUIDE = [
        ['Mở kiếp mới', ['Xem ngay Linh căn và Thể chất ở Tổng quan. Tốc độ tu luyện theo linh căn (số của game): ' + LC.map((x) => x.ten.replace(' linh căn', '') + ' ×' + x.toc_do).join(', ') + '.',
          'Kiếp đầu mà linh căn dưới ×1,0 thì nên làm lại kiếp.', 'Phàm nhân: tránh đánh nhau, nhịn là chính. Mua tâm pháp rẻ nhất và đôi giày đi nhanh.']],
        ['Tu luyện, bế quan', ['Bế quan ở nơi linh khí đậm (bật lớp Linh khí: Thêm → Bản đồ).', 'Mỗi năm bế quan tốn 1 năm Lịch luyện. Hết Lịch luyện thì tu vi tăng rất chậm, chỉ phí thọ: ra ngoài đi lịch luyện.',
          'Bị quấy nhiều khi bế quan: đổi chỗ hoặc mở động phủ ở nơi yên tĩnh.']],
        ['Đột phá, bình cảnh, tâm ma', ['Nút Đột phá sáng khi đầy tu vi và đang ở Đại viên mãn.', 'Thanh Bình cảnh / Tích lũy hiện ra thì cần đan (Xung Quan Đan, Phá Chướng Đan) hoặc cơ duyên bên ngoài.',
          'Dùng đúng đan đột phá (Trúc Cơ Đan cho Trúc Cơ…), dọn tâm ma để tăng tỉ lệ. Lên đại cảnh giới được cộng nhiều thọ.']],
        ['Kiếm linh thạch', ['Làm nhiệm vụ, săn thú ở vùng viền xanh rồi bán nguyên liệu, hái dược (không hái linh điền của tông môn).',
          'Đặt hàng ở tiệm rồi quay lại sau 2–3 năm. Từ Trúc Cơ: gom linh thạch mua công pháp, pháp khí, dự đấu giá ở thành lớn (canh trước ở nhóm Tìm).']],
        ['Tông môn', ['Từ Luyện Khí có thể vào tông môn: xem công pháp chính của tông có hợp linh căn không, không thì làm tán tu.', 'Tạp linh căn thường bị từ chối.']],
        ['Kinh mạch', ['Món đặt trên ô cùng màu được tăng, khác màu bị giảm.', 'Công pháp chạm đan điền thì thông và dẫn tiếp; pháp khí thông nhưng không dẫn tiếp (ngõ cụt).',
          'Ô khiếu huyệt chấm vàng: món phủ lên được ×2; mỗi khiếu huyệt thêm +0,25.', 'Món mới đặt chỉ khoảng 50% sức, lên dần tới 100% theo thời gian.']],
        ['Chiến đấu', ['Màu trận: xanh có lợi, vàng ngang sức, đỏ / tím nên chạy.', 'Bị thương nặng mà thua thì có thể mất mạng: luôn mang đan trị thương, dùng ngay khi bị thương.',
          'Tâm pháp hồi linh lực mỗi lượt, chiêu thì tốn: tốn nhiều hơn hồi thì đánh lâu sẽ cạn.', 'Trận quan trọng hoặc ngang sức thì tự đánh tay.']],
        ['Đi đường', ['Thời gian đi phụ thuộc quãng đường và đồ đi lại; đi nhanh thì ít bị chặn đường.', 'Xem màu viền vùng trước khi đi: đỏ, tím là nguy hiểm.']],
        ['Luân hồi', ['Hết thọ thì luân hồi; thành tựu đổi thành điểm ở Vong Xuyên.', 'Thứ đã "khắc vào chân linh" giữ qua mọi kiếp.']],
      ];
      a.append(section('bk_cn', 'Cẩm nang', (bb) => { for (const [t, lines] of GUIDE) bb.append(section('bk_g_' + norm(t).replace(/\W+/g, '_'), t, (b) => { for (const l of lines) b.append(el('div', S.txt, '· ' + l)); }, false));
        bb.append(el('div', S.sub, 'Tóm từ Cẩm nang tân thủ 0.3.1 của cộng đồng (mẹo chơi) và số liệu đọc từ game.')); }, false));
    },
    /*@HET v_bk*/
    /*@KHOI v_gt v1*/
    gt(a, ctx, again) {
      const pick = (label, key, opts, tip, after) => hang(label, tip, chonNut(opts, (v) => String(CFG[key]) === String(v), (v) => { CFG[key] = v; saveCfg(); act('đổi ' + key); if (after) safe(after); }));
      const tg = (label, get, set, tip, after) => batTat(label, get, set, tip, after || (() => cdChay('map', redrawMap)));
      const tip4 = (lam, bat, tat, md) => lam + ' Bật: ' + bat + ' Tắt: ' + tat + ' Mặc định: ' + md + '.';
      const theThe = (mau, tieu, mo, nut) => { const c = el('div', 'margin:4px 0 8px;padding:8px 10px;border:2px solid ' + mau + ';border-left-width:6px;border-radius:8px;background:var(--giay,#f3ead6);display:grid;gap:3px');
        const top = el('div', 'display:flex;align-items:center;justify-content:space-between;gap:8px'); top.append(el('div', 'font-weight:700;color:' + mau + ';' + F(14), tieu)); if (nut) { nut.style.minHeight = '36px'; top.append(nut); }
        c.append(top, el('div', S.sub, mo)); return c; };
      const theCheDo = () => { const tt = CFG.cheDo === 'tt';
        const b = btn(tt ? 'Về Tân thủ' : 'Chuyển', () => { CFG.cheDo = tt ? 'tan' : 'tt'; if (tt) CFG.giuTanThu = true; saveCfg(); act('chế độ ' + CFG.cheDo); safe(rebuildAll); }, tt ? 'nut-phu' : 'nut-chinh');
        return theThe('#3b6e3f', tt ? '🎯 Chế độ: Thành thạo' : '🌱 Chế độ: Tân thủ', tt ? 'Đang ẩn bớt chỉ dẫn cho gọn. Đổi lại lúc nào cũng được.' : 'Đang hiện Cẩm nang và chỉ dẫn từng bước. Quen game rồi thì chuyển Thành thạo cho gọn.', b); };
      const theHeLo = () => { const cg = safe(() => ctx.run.nhanVat.canhGioi, 0) || 0; const tenNA = safe(() => realmName(CG_NA, 0).replace(/ Sơ kỳ$/, ''), 'Nguyên Anh');
        if (cg < CG_NA && !CFG.heLo) return theThe('#7d6e55', '🔒 Hé lộ · mở khi lên ' + tenNA, 'Hiện cả thứ game đang giấu: dị bảo, bí cảnh, sự kiện, chỗ người quen. Phần lớn dị bảo cần ' + tenNA + '.', null);
        const b = btn(CFG.heLo ? 'Tắt' : 'Bật', async () => { if (!CFG.heLo && !(await hoiChac('Bật Hé lộ?', 'Sẽ thấy cả thứ game đang giấu trong kiếp này. Sang kiếp mới tự tắt.'))) return;
          datHeLo(!CFG.heLo); act('hé lộ ' + CFG.heLo); again(); }, CFG.heLo ? 'nut-phu' : 'nut-chinh');
        const c = theThe('#6a3d8a', '🔮 Hé lộ: ' + (CFG.heLo ? 'Bật' : 'Tắt'), CFG.heLo ? 'Đang hiện cả thứ game giấu. Chỉ kiếp này, sang kiếp mới tự tắt.' : 'Chỉ hiện những gì nhân vật đã biết. Bật để thấy dị bảo, bí cảnh, sự kiện game giấu (chỉ kiếp này).', b);
        c.id = 'htt-the-helo'; if (CFG.nhayHeLo) { CFG.nhayHeLo = 0; setTimeout(() => safe(() => { c.scrollIntoView({ block: 'center', behavior: 'smooth' }); c.style.animation = 'htt-rung 0.6s 3'; c.style.boxShadow = '0 0 0 3px #b894d8'; }), 250); } return c; };
      // ── Hướng dẫn (mục Thêm → Hướng dẫn dùng các section dưới) ──
      a.append(section('gt_tour', '🐾 Bắt đầu nhanh', (b) => {
        const B = [['Nút mèo', 'Chạm để mở / đóng mod. Có dấu ! là có việc cần làm: chạm là tới đúng chỗ. Kéo nút để dời. Máy tính: phím ' + (CFG.phim || 'F').toUpperCase() + '.'],
          ['5 nhóm', 'Tu luyện · Tự động · Tìm đồ · Hồng Trần · Thêm. Chạm đúp thanh tiêu đề để đưa khung về giữa. Chạm nhóm, rồi chạm mục ở hàng trên. Thêm → Hướng dẫn → Mod có gì: danh sách chức năng, chạm là tới.'],
          ['Lộ trình', 'Tu luyện → Lộ trình: việc nên làm tiếp, có lý do và nút đi luôn.']];
        const i = Math.min(CFG.tour || 0, 2); b.append(el('div', 'font-weight:700;' + F(13), 'Bước ' + (i + 1) + '/3 · ' + B[i][0]), el('div', S.txt, B[i][1]));
        b.append(row(i > 0 ? btn('← Trước', () => { CFG.tour = i - 1; saveCfg(); again(); }, 'nut-phu') : null,
          i < 2 ? btn('Tiếp →', () => { CFG.tour = i + 1; saveCfg(); again(); }, 'nut-chinh') : btn('Xong ✓', () => { CFG.tour = 3; OPEN.gt_tour = false; lsSet('open', OPEN); saveCfg(); again(); }, 'nut-chinh')));
      }, (CFG.tour || 0) < 3));
      a.append(section('gt_codi', '🧭 Mod có gì', (b) => {
        b.append(el('div', S.sub, 'Mỗi chức năng một dòng. Chạm Đi tới là tới đúng chỗ.'));
        const CO = [['tl', 'mt', 'Việc nên làm tiếp, có lý do'], ['tl', 'nv', 'Chỉ số, thọ, linh căn, thể chất'], ['tl', 'km', 'Tự xếp kinh mạch tốt nhất, tránh nghịch'], ['tl', 'dp', 'Linh điền, linh dược sắp chín'],
          ['tl', 'pb', 'Pháp bảo, nuốt món nào, dị văn'], ['tl', 'nl', 'Ấp trứng, nâng huyết mạch, tẩy dòng xấu'], ['td', 'hop', 'Mọi tin cần biết, chạm là tới'], ['td', 'san', 'Tự săn yêu thú an toàn, hái thuốc, nhật ký'],
          ['td', 'rr', 'Roll tư chất không tốn gì'], ['tim', 'tk', 'Tìm món, quái, nơi, tông môn, sự kiện'], ['tim', 'canh', 'Canh món: báo đấu giá, quái mang món'], ['tim', 'db', 'Dị bảo: ở đâu, còn bao lâu'], ['tim', 'ct', 'Làm được gì, thiếu gì, mua ở đâu'],
          ['th', 'qd', 'Sự kiện, cơ duyên, chỗ linh khí quanh đây'], ['th', 'bc', 'Trợ lý bí cảnh, Triều Khư'], ['th', 'nm', 'Người quen, đạo lữ, kẻ thù'], ['th', 'tm', 'Tông môn, kỳ tuyển đồ'],
          ['them', 'mat', 'Giảm sáng, lọc ánh sáng xanh ban đêm']];
        for (const [g, k, mo] of CO) { const gr = GROUPS.find((x) => x.k === g); const it = gr && gr.items.find((x) => x.k === k); if (!it) continue;
          b.append(line(it.ten + ' · ' + mo, btn('📍 Đi tới', () => { act('mod có gì ' + g + '/' + k); for (const l of [...LIVE]) safe(() => l.open && l.open(g, k)); }, 'nut-nho'))); }
      }, false, 'Danh sách chức năng · Đi tới'));
      a.append(section('gt_moi', '✨ Có gì mới · lịch sử bản', (b) => {
        b.append(el('div', 'font-weight:700;' + F(13), 'Bản ' + VER + ' · cho game 0.3.2'));
        for (const t of MOI_BAN_44.concat(MOI_BAN_431)) b.append(el('div', S.txt, '· ' + t));
        b.append(el('div', 'font-weight:700;margin-top:4px;' + F(13), 'Bản 4.3'));
        for (const t of MOI_BAN_43) b.append(el('div', S.txt, '· ' + t));
        b.append(el('div', 'font-weight:700;margin-top:4px;' + F(13), 'Bản 4.2'));
        for (const t of MOI_BAN_42) b.append(el('div', S.txt, '· ' + t));
        b.append(el('div', 'font-weight:700;margin-top:4px;' + F(13), 'Bản 4.1.1'));
        for (const t of MOI_BAN_411) b.append(el('div', S.txt, '· ' + t));
        b.append(el('div', 'font-weight:700;margin-top:4px;' + F(13), 'Bản 4.1'));
        for (const t of MOI_BAN) b.append(el('div', S.txt, '· ' + t));
        b.append(el('div', 'font-weight:700;margin-top:4px;' + F(13), 'Bản 4.0'));
        b.append(el('div', S.txt, '· ⬇ Cập nhật online: mở game là mod tự xem có bản mới, chạm Cập nhật ngay là tự cài và tải lại trang. Chỉ nhận bản có chữ ký chủ mod. Sao lưu kiếp trước khi cài, lỗi thì tự về bản cũ. Nút 🔄 Cập nhật mod ở đầu Cài đặt.'));
        b.append(el('div', 'font-weight:700;margin-top:4px;' + F(13), 'Bản 3.2.0 (đã gộp vá 3.1.1)'));
        for (const t of ['💎 Phần thưởng lớn dưới lựa chọn sự kiện (−tâm ma, +thọ, khí vận, phá bình cảnh, tu luyện lâu, ngộ công pháp, đồ quý) và báo sự kiện lớn quanh đây. Chỉ món lớn, tắt được ở Cài đặt.',
          'Bí cảnh: luật riêng từng nơi, tu sĩ khác (ai cầm bảo vật, ý định ngày mai), ấn còn giữ đổi 2 năm tu luyện, một lần phá bình cảnh mỗi chuyến. Triều Khư: báo trước khi nước dâng, nguy cơ kẹt, cổ quy.',
          'Ngự linh: nâng huyết mạch bằng liệu, tẩy dòng xấu (cần gì, lần nạp tới).', 'Nâng phẩm chất cảnh giới đang ở (dưỡng phẩm, trùng kết) từ vá 3.1.1.',
          'Chỉ còn 1 mod: cài bản vá như mod thường, mod tự nhận rồi tự gỡ mod vá. Cập nhật bản đầy đủ: Cấu hình → Mods → Cài mod → Chọn tệp .zip, game tự thay bản cũ.']) b.append(el('div', S.txt, '· ' + t));
        b.append(el('div', 'font-weight:700;margin-top:4px;' + F(13), 'Bản 3.1.0'));
        for (const t of ['Bí cảnh (game 0.3.2): Hồng Trần → Bí cảnh. Đang ở trong thì có Trợ lý: còn mấy ngày, cách ra và điểm hẹn, đại cơ duyên cần mấy ấn ở đâu, đặc điểm, túi gom, nhật ký. Ở ngoài: bí cảnh đã biết, hợp cảnh giới, khi nào mở, Triều Khư.',
          'Bền với cập nhật: game dời hàm thì mod tự dò lại; phần nào hỏng thì chỉ phần đó khóa 🔒, phần khác vẫn chạy, không làm sập game. Game đổi bản thì báo một dòng. Có 📦 Gói đối chiếu để gửi nhóm vá.',
          'Tìm kiếm chung (nay ở Tìm đồ → Tìm): đồ trong tiệm (✦ Hợp tôi: công pháp, pháp khí hợp linh căn), bí cảnh, chỗ linh khí, tông môn, sự kiện.',
          '📍 Đi tới ở mọi dòng nơi bán (Canh đồ, Chế tạo, Lộ trình), nơi gần nhất lên đầu.',
          'Tự săn · Hành tẩu: thêm hái thuốc, đào quặng, thần thức quét vùng (tìm linh dược, lần theo âm khí) tại chỗ. Tu vi đầy chỉ nhắc, không dừng. Trận không cho tốc chiến thì bỏ qua con đó. Dừng vì điều kiện nào thì có nút Săn tiếp lần này / Tắt hẳn. Trong bí cảnh tự nghỉ, ra là săn tiếp.',
          'Sao lưu kiếp tự động trước khi vào bí cảnh và đột phá lớn, khôi phục 1 chạm. ↺ Hiện lại mọi thứ đã ẩn. Điện thoại: mod tự thu nhỏ khi game mở sự kiện, trận.', 'Nhẹ máy hơn: ⓘ sự kiện chỉ quét khi game đang mở sự kiện.']) b.append(el('div', S.txt, '· ' + t));
        b.append(el('div', S.sub + ';margin-top:4px', 'Bản 3.1 trở về trước: xem bài đăng cũ trong group.'));
      }, false, 'Bản ' + VER));
      a.append(section('gt_hd', '📖 Cách dùng (4 phần)', (b) => {
        for (const [k, t] of [['1. Nút mèo', 'Chạm mở / đóng, kéo để dời. Dấu ! = có việc: 1 việc thì chạm là tới đúng dòng, nhiều việc thì mở Hộp tin.'],
          ['2. 5 nhóm', 'Tu luyện (Lộ trình, nhân vật, kinh mạch, động phủ, pháp bảo, ngự linh) · Tự động (Hộp tin, Tự săn + nhật ký, Luân Hồi) · Tìm đồ (Canh đồ, Dị bảo, 🔍 Tìm: ô tìm to cho món, quái, đơn phương, nơi, tông môn, sự kiện, Chế tạo) · Hồng Trần (Quanh đây, Bí cảnh, Quan hệ, Tông môn) · Thêm (Cài đặt, Bảo vệ mắt, Hướng dẫn, Ủng Hộ).'],
          ['3. Dấu', '! tím Nguy · ! đỏ Cần làm · ● vàng Nên · ✓ xanh Ổn. Chạm (i) để đọc giải thích.'],
          ['4. Khi lỗi', 'Phần lỗi tự tắt, phần khác vẫn chạy. Cài đặt → Sao lưu → 📦 Báo lỗi, gửi file vào nhóm hoặc Discord.']]) b.append(el('div', S.txt, k + ': ' + t));
      }, true));
      // ── Cài đặt (mục Thêm → Cài đặt: phần _main + gt_luu) ──
      a.append(hopCapNhat());
      a.append(nhom('Thông báo',
        pick('Mức báo', 'bao', [['quan', 'Quan trọng'], ['tat_ca', 'Tất cả'], ['tat', 'Tắt']], tip4('Dấu ! trên nút mèo.', 'Quan trọng: chỉ tin đỏ lên dấu !; Tất cả: tin vàng cũng lên.', 'không dấu, chỉ ghi Nhật ký.', 'Quan trọng')),
        fold('gt_bao', 'Từng loại tin', 'Đỏ · Vàng · Nhật ký · Tắt', (body) => {
          for (const [k, l, d, tip] of NLOAI) { const opts = NGUY.includes(k) ? [['do', 'Đỏ'], ['vang', 'Vàng']] : [['do', 'Đỏ'], ['vang', 'Vàng'], ['nk', 'Nhật ký'], ['tat', 'Tắt']];
            body.append(hang(l, tip + ' Mặc định: ' + NTEN[d] + '.' + (NGUY.includes(k) ? ' Tin nguy: thấp nhất là Vàng.' : ''), chonNut(opts, (v) => ((CFG.baoLoai || {})[k] || d) === v, (v) => { CFG.baoLoai = Object.assign({}, CFG.baoLoai, { [k]: v }); if (CFG.boDem) CFG.boDem[k] = 0; saveCfg(); act('báo ' + k + '=' + v); cdChay('kiem', runChecks); }))); }
          body.append(batTat('Nhắc chén trà (tối đa 3 lần cả đời mod)', () => CFG.nhacTra !== false, (v) => { CFG.nhacTra = v; }, tip4('Sau khi mod giúp vượt cửa khó (đột phá cảnh giới lớn), ghi 1 dòng Nhật ký.', 'ghi.', 'không bao giờ nhắc.', 'Bật; ghé Cảm ơn là thôi hẳn')));
        })),
        nhom('Chơi',
          batTat('🔮 Hé lộ', () => !!CFG.heLo, (v) => datHeLo(v), ('Bật: mỗi lựa chọn sự kiện có dấu lợi hại (💎 cực ngon · 🎁 lợi · ⚔️ phải đánh · ⚠️ hại · ○ không gì), chạm để xem kèm tỉ lệ thật; hiện cả dị bảo, bí cảnh, sự kiện game giấu nhưng chỉ cái vừa sức. Không vẽ gì lên bản đồ. Tắt: chơi như game gốc.'), () => safe(rebuildAll)),   // 4.3.1
          pick('Hé lộ trong sự kiện hiện', 'heLoKieu', [['tu', 'Tự động'], ['chu', 'Chữ'], ['dau', 'Dấu']], tip4('Chữ: một dòng nhỏ dưới lựa chọn, đọc luôn không cần chạm. Dấu: icon gọn ở mép phải, chạm (máy tính: rê chuột) để xem. Chạm dấu hay dòng chữ không bao giờ chọn lựa chọn.', '', '', 'Tự động: Chữ ở mọi máy'), () => safe(xoaHL)),
          batTat('🧬 Gợi ý Build hợp tư chất', () => CFG.build !== false, (v) => { CFG.build = v; rebuildAll(); }, tip4('Trong mục Nhân vật: gợi ý công pháp, kinh mạch, tông môn hợp linh căn + thể chất của bạn.', '', '', 'Bật')),
          pick('Mức hé lộ', 'heLoMuc', [['gon', 'Gọn'], ['du', 'Đủ']], tip4('Gọn: chỉ hiện phần thưởng chắc chắn, cái hại, đối thủ mạnh hơn bạn và tỉ lệ bại cao. Bỏ lựa chọn lặp lại kiểu săn yêu, đánh vừa sức. Đủ: hiện tất cả.', '', '', 'Mặc định Gọn'), () => safe(xoaHL)),
          ...Object.keys(CFG.tat).filter((k) => CD_TEN[k]).map((k) => hang('🔌 ' + CD_TEN[k], 'Đang tắt' + (CFG.tat[k].tu ? ' (tự tắt vì lỗi lặp' + (CFG.tat[k].mod ? ', có thể do mod ' + CFG.tat[k].mod : '') + ')' : ' (bạn đã tắt)') + '. Bấm Bật lại để dùng tiếp.', btn('Bật lại', () => { cdDat(k, false); rebuildAll(); }, 'nut-nho'))),   // 4.4.4
          pick('Khi bấm 📍 Đi tới', 'diToi', [['ghim', 'Ghim'], ['di', 'Đi luôn']], tip4('Ghim: bản đồ bay tới, cắm dấu, nhân vật đứng yên. Đi luôn: game hỏi rồi đi.', '', '', 'Ghim')),
          tg('💎 Báo sự kiện lớn', () => CFG.suKienLon !== false, (v) => { CFG.suKienLon = v; }, tip4('Sự kiện trong tầm đi lại có phần thưởng lớn thì báo vàng vào Hộp tin, kèm Đi tới.', 'báo.', 'không báo.', 'Bật')),
          tg('Vẽ dấu bản đồ', () => Object.values(CFG.map || {}).some(Boolean), (v) => { CFG.map = { hen: v, canh: v, dibao: v, thu: v }; }, tip4('Vòng màu trên bản đồ: hẹn (xanh), món canh (vàng), dị bảo (tím), kẻ thù (đỏ).', 'vẽ.', 'bản đồ sạch.', 'Tắt'))),
        nhom('Giao diện',
          fold('gt_gd', 'Giao diện theo thiết bị', 'Cỡ khung, chữ, vị trí nhóm', (body) => { body.append(pick('Chế độ nhẹ', 'nhe', [['tu', 'Tự động'], ['bat', 'Bật'], ['tat', 'Tắt']], tip4('Tắt hiệu ứng chuyển động, bóng đổ cho mượt. Tự động: máy yếu tự bật.', '', '', 'Tự động'), rebuildAll)); body.append(pick('Kiểu khung', 'kieuMay', [['tu', 'Tự chọn'], ['hep', 'Hẹp'], ['thuong', 'Thường']], tip4('Hẹp: thanh nhóm chỉ còn icon, mục trượt ngang, hợp máy nhỏ hoặc chữ to.', '', '', 'Tự chọn (mod đo bề rộng màn hình và cỡ chữ game)'), rebuildAll)); safe(() => VIEWS.gd(body)); }),
          fold('gt_phim', 'Phím / nút', 'Phím tắt, nút nổi', (body) => {
            const goi = [['f', 'F'], ['w', 'W'], ['z', 'Z'], ['`', '`'], ['', 'Tắt']]; if (CFG.phim && !goi.some((x) => x[0] === CFG.phim)) goi.splice(3, 0, [CFG.phim, CFG.phim.toUpperCase()]);
            body.append(hang('Phím mở mod (máy tính)', tip4('Phím mở / đóng mod.', '', '', 'F'), chonNut(goi, (v) => (CFG.phim || '') === v, (v) => { CFG.phim = v; saveCfg(); act('gán phím ' + (v || 'tắt')); safe(mountFab); })),
              tg('Hiện nút nổi', () => CFG.fab, (v) => { CFG.fab = v; mountFab(); }, tip4('Nút mèo trên màn hình.', 'hiện.', 'mở bằng bảng Hộ Đạo của game hoặc phím.', 'Bật')),
              pick('Cỡ nút nổi', 'fabCo', [[0.8, '80%'], [1, '100%'], [1.2, '120%'], [1.5, '150%']], 'Cỡ nút mèo.', () => safe(mountFab)),
              tg('Chạm ngoài khung thì thu', () => CFG.an, (v) => { CFG.an = v; }, tip4('Chạm bản đồ là khung mod tự đóng.', 'tự thu.', 'chỉ đóng bằng ✕.', 'Bật')));
          })));
      a.append(section('gt_kiep', '💾 Sao lưu kiếp', (b) => {
        b.append(el('div', S.sub, 'Mod tự cất bản save của kiếp vào bộ nhớ riêng của trình duyệt (không đụng chỗ lưu của game) lúc vừa vào bí cảnh và lúc tu vi đầy sắp đột phá lớn. Giữ ' + (CFG.saoLuuSo || 3) + ' bản gần nhất. Có chuyện thì Khôi phục.'));
        b.append(batTat('💾 Tự sao lưu', () => CFG.saoLuu === true, (v) => { CFG.saoLuu = v; }, 'Mặc định Tắt (mượt nhất): mod chỉ nhắc trước đột phá và lúc vào bí cảnh. Bật: tự sao lưu đúng 2 lúc đó, lúc máy rảnh. Mỗi bản khoảng 1 MB, chỉ nằm trên máy này.'), batTat('Nhắc sao lưu đúng lúc', () => CFG.nhacSL !== false, (v) => { CFG.nhacSL = v; }, 'Đột phá tỉ lệ thấp thì hiện 1 dòng nhỏ kèm nút 💾. Đã sao lưu gần đây thì tự ẩn. Mặc định: Bật.'));
        const list = el('div', 'display:grid;gap:5px'); b.append(row(btn('💾 Sao lưu ngay', async () => { const ok = await saoLuu('tay'); toast(ok ? 'Đã sao lưu kiếp.' : 'Chưa sao lưu được (chưa vào kiếp?).'); ve(); }, 'nut-chinh')), list);
        const ve = async () => { const all = await bkAll().catch(() => []); list.replaceChildren(); if (!all.length) { list.append(el('div', S.sub, 'Chưa có bản nào.')); return; }
          for (const x of all) { const c = card(x.ten + ' · ' + x.cg, 'Năm game ' + Math.floor(x.nam) + ' · ' + (SL_TEN[x.why] || x.why) + ' · lúc ' + new Date(x.t).toLocaleString('vi-VN'), null);
            c.append(row(btn('↺ Khôi phục', async () => { const w = WIN.el; if (w) w.style.display = 'none';
              const ok = await safe(() => TT.ui.confirm({ title: 'Khôi phục bản sao lưu?', text: 'Kiếp đang chơi sẽ quay về lúc ' + x.ten + ', năm ' + Math.floor(x.nam) + ' (' + (SL_TEN[x.why] || x.why) + '). Mọi thứ sau thời điểm đó mất. Nên Sao lưu ngay bản hiện tại trước.', ok: 'Khôi phục' }), Promise.resolve(false));
              if (w && WIN.el === w) w.style.display = 'flex'; if (!ok) return; try { TT.game.importSave(x.data); CTX_RUN = null; act('khôi phục sao lưu'); toast('Đã khôi phục.'); } catch (e) { toast('Không khôi phục được: ' + (e.message || e)); } }, 'nut-phu'),
              btn('⬇ Tải file', () => { taiVe('van-kiep-tu-tien-' + norm(x.ten).replace(/\s+/g, '-') + '-nam' + Math.floor(x.nam) + '.vkt', x.data); }, 'nut-nho'))); list.append(c); } };
        ve();
      }, false, 'Tự cất trước khi vào bí cảnh / đột phá lớn · khôi phục'));
      a.append(section('gt_an', '↺ Hiện lại · không che game', (b) => {
        const nb = safe(() => notiList().filter((x) => x.bo).length, 0); const nq = Object.keys(CFG.san.boQua || {}).length; const ns = Object.keys(AUTO.skipEnemy || {}).length; const nd = Object.values(OPEN).filter((v) => v === false).length;
        const r0 = (t, n, f) => line(t + ' · ' + n, n ? btn('↺ Hiện lại', () => { f(); act('hiện lại: ' + t); again(); }, 'nut-nho') : null, n ? null : 'var(--muc-nhat)');
        b.append(r0('Tin Hộp tin đã bỏ qua', nb, () => { for (const x of notiList()) x.bo = false; notiSave(); notiPaint(); }),
          r0('Yêu thú đánh dấu Không đánh', nq, () => { CFG.san.boQua = {}; saveCfg(); }),
          r0('Yêu thú tự săn bỏ qua trong lượt này', ns, () => { AUTO.skipEnemy = {}; }),
          r0('Mục đã thu gọn', nd, () => { for (const k of Object.keys(OPEN)) if (OPEN[k] === false) delete OPEN[k]; lsSet('open', OPEN); }),
          line('Hướng dẫn Bắt đầu nhanh', btn('↺ Xem lại', () => { CFG.tour = 0; OPEN.gt_tour = true; lsSet('open', OPEN); saveCfg(); for (const l of [...LIVE]) safe(() => l.open && l.open('them', 'hd')); }, 'nut-nho')));
        b.append(batTat('Điện thoại: tự thu nhỏ khi game mở sự kiện, trận, bí cảnh', () => CFG.thuNho !== false, (v) => { CFG.thuNho = v; }, 'Mặc định Bật. Game vừa mở sự kiện, trận đánh hay vào bí cảnh thì mod tự thu về nút mèo để không che nút của game; xong việc thì mở lại đúng chỗ cũ. Đang tự săn thì không thu. Máy tính (khung neo trái) không cần.'));
      }, false, 'Tin, yêu thú đã ẩn · hướng dẫn · thu nhỏ khi game bận'));
      a.append(section('gt_luu', '🔁 Mã cài đặt · chuyển máy', (b) => {
        const box = input('Dán mã cài đặt vào đây…', '');
        b.append(row(btn('Xuất', () => { const o = { cfg: Object.assign({}, CFG, { winPos: null, fabPos: null }), open: OPEN };
          const code = 'HTT1.' + btoa(unescape(encodeURIComponent(JSON.stringify(o)))); const ok = safe(() => { navigator.clipboard.writeText(code); return true; }, false); box.value = code; toast(ok ? 'Đã chép mã cài đặt.' : 'Mã đã hiện trong ô, hãy tự chép.'); act('xuất cài đặt'); }, 'nut-chinh'),
          btn('Nhập', () => { const t = box.value.trim(); if (!t.startsWith('HTT1.')) { toast('Mã không đúng.'); return; }
            const o = safe(() => JSON.parse(decodeURIComponent(escape(atob(t.slice(5))))), null); if (!o || typeof o.cfg !== 'object') { toast('Mã hỏng, chép lại thử.'); return; }
            const keep = { winPos: CFG.winPos, fabPos: CFG.fabPos }; Object.assign(CFG, o.cfg, keep); saveCfg(); if (o.open) { Object.assign(OPEN, o.open); lsSet('open', OPEN); } AUC.sig = ''; act('nạp cài đặt'); toast('Đã nạp cài đặt.'); safe(applyEye); safe(mountFab); rebuildAll(); }, 'nut-nho')), box);
        const off = Object.entries(DISABLED); if (off.length) b.append(el('div', S.txt + ';color:' + MUC.do, '🔒 Đang tạm tắt: ' + off.map(([k]) => k).join(', ')));
        b.append(batTat('Kèm file save vào file báo lỗi', () => CFG.loiKemSave !== false, (v) => { CFG.loiKemSave = v; }, tip4('Người sửa mở đúng tình huống lỗi.', 'kèm save.', 'chỉ gửi máy, phiên bản, lỗi.', 'Bật')));
        b.append(el('div', S.sub, 'Xuất / Nhập: mang cài đặt sang máy khác. Báo lỗi nằm ở ô đầu Cài đặt.'));
      }, false, 'Xuất · Nhập mã cài đặt'));
      a.append(section('gt_dev', '🛠 Dành cho người làm mod', (b) => {
        b.append(el('div', S.txt, 'Các nút dưới lấy dữ liệu game để người làm mod cập nhật mod khi game đổi. Người chơi không cần bấm, bấm cũng không thay đổi gì trong game.'));
        b.append(el('div', S.sub, 'Game ' + safe(() => TT.gameVersion, '?') + ' · mod ' + VER + '. Tải lần lượt 3 tệp rồi gửi người làm mod.'));
        const xin = (f) => async () => { if (await hoiChac('Lấy dữ liệu game?', 'Nút này dành cho người làm mod. Người chơi không cần bấm, bấm cũng không đổi gì trong game.')) f(); };
        b.append(row(btn('📄 Báo cáo tự kiểm', xin(() => { if (taiVe('doi-chieu-ho-tro-tan-thu-' + ngayGio() + '.json', goiBaoCao(), 'application/json')) toast('Đã tải báo cáo tự kiểm.'); act('tải báo cáo đối chiếu'); }), 'nut-nho'),
          btn('🧩 Code game', xin(() => taiFileGame('js')), 'nut-nho'), btn('📚 Nội dung game', xin(() => taiFileGame('json')), 'nut-nho')));
      }, false, 'Lấy dữ liệu game khi game cập nhật'));
    },
    /*@HET v_gt*/
    /*@KHOI v_timc v1*/
    timc() { /* ô Tìm chung được gắn ở showItem (giữ 1 ô qua các lần vẽ lại) */ },
    /*@HET v_timc*/
    /*@KHOI v_mat v1*/
    mat(a) {
      const lv = (label, key, tip) => hang(label, tip, chonNut([[0, 'Tắt'], [1, 'Nhẹ'], [2, 'Vừa'], [3, 'Mạnh']], (v) => Number(CFG[key] || 0) === v, (v) => { CFG[key] = v; saveCfg(); act('mắt ' + key + '=' + v); applyEye(); }));
      a.append(el('div', S.sub, 'Chơi lâu, chơi đêm cho đỡ mỏi mắt. Chỉ phủ màu lên màn hình, không đổi gì trong game.'),
        lv('Chế độ đêm', 'dem', 'Giảm sáng 10 / 20 / 30%. Mặc định: Tắt.'), lv('Lọc ánh sáng xanh', 'loc', 'Phủ màu ấm trong suốt. Mặc định: Tắt.'),
        batTat('Tự bật Vừa từ 19 giờ tới 6 giờ', () => CFG.demTuDong, (v) => { CFG.demTuDong = v; }, 'Theo giờ trên máy. Mặc định: Tắt.', applyEye));
    },
    /*@HET v_mat*/
    /*@KHOI v_km v1*/
    km(a, ctx, again) {
      // Kinh mạch tự xếp: thử trên BẢN SAO nhân vật bằng chính hàm tính kinh mạch của game (tinhKinhMach), không đổi gì cho tới khi bấm Áp.
      const K = C('character/kinh_mach'); const L = C('character/meridianLoadout'); const ct = ctx.content; const nv = ctx.run.nhanVat;
      if (!K.tinhKinhMach || !K.validPlacements) { a.append(card('🔒 Phần này tạm tắt', 'Bản game này đổi hàm kinh mạch, mod chưa khớp.', 'vang')); return; }
      const ban = inTrip() ? 'Đang ở trong bí cảnh' : safe(() => K.banViec(ctx), null);
      safe(boDongBo);   /* tm4-1115: nạp hướng tu của bộ đang dùng */
      const slots = safe(() => L.loadoutsOf(nv), []) || []; const act0 = safe(() => L.activeLoadout(nv), 0) || 0;
      const TEN_BO = CFG.kmBoRieng !== false ? [0, 1, 2].map((i) => 'Bộ ' + (i + 1) + ' · ' + MT_TEN[boHuong(i).muc]) : ['Bộ 1 · Chiến đấu', 'Bộ 2 · Bế quan, đột phá', 'Bộ 3 · tự do'];
      const tinh = (n0) => safe(() => K.tinhKinhMach(n0, ct), null);
      // ── 🧘 Bế quan: thẻ đầu mục ──
      const bq = el('div', S.card + ';border-left:5px solid ' + MUC.xanh + ';display:grid;gap:4px');
      bq.append(el('div', 'font-weight:700;' + F(14), '🧘 Bế quan'));
      const b2 = slots[1] ? safe(() => L.previewLoadout(nv, ct, 1), null) : null; let mo = '';
      if (slots.length < 2) mo = 'Chưa có bộ 2: mở thêm ở bảng Kinh mạch của game (mod không tự mở).';
      else if (act0 === 1) mo = 'Đang dùng bộ bế quan ✓. Bấm để mở Bế quan.';
      else if (!b2 || !b2.ok || !(b2.pieces || []).length) mo = 'Bộ 2 chưa xếp mảnh: chọn Mục tiêu Bế quan bên dưới → Tính → Áp (khi đang ở bộ 2).';
      else { const n2 = structuredClone(nv); n2.kinhMach.manh = b2.pieces.map((p) => ({ ...p })); const k2 = tinh(n2) || {}; const bd = k2.biDong || {};
        mo = 'Đổi sang Bộ 2 (đột phá +' + num((bd.dot_pha || 0) * 100, 1) + '%, kháng tâm ma +' + num((bd.khang_tam_ma || 0) * 100, 1) + '%, linh lực ' + num(k2.linhLuc || 0, 1) + ') rồi mở Bế quan.'; }
      { const b1 = slots.length >= 2, b2ok = act0 === 1 || !!(b2 && b2.ok && (b2.pieces || []).length);
        const st = (ok, t) => el('div', S.txt + ';color:' + (ok ? MUC.xanh : 'var(--muc)'), (ok ? '✓ ' : '○ ') + t);
        bq.append(st(b1, '① Có bộ 2' + (b1 ? '' : ' · mở thêm ở bảng Kinh mạch của game')), st(b2ok, '② Bộ 2 đã xếp' + (b2ok ? '' : ' · chọn Bế quan ở ⚙ Cách xếp rồi bấm Tự xếp')), st(false, '③ Bế quan'), el('div', S.sub, mo)); }
      const coThe = slots.length > 1 && (act0 === 1 || (b2 && b2.ok && (b2.pieces || []).length));
      const nutBQ = btn('🧘 Bế quan với bộ 2', () => { if (ban) { toast(ban + ': xong việc rồi bấm lại.'); return; } if (act0 !== 1) { const r0 = safe(() => G().switchLoadout(1), 'x'); if (typeof r0 === 'string') { toast(r0); return; } }
        CFG.bqDung = true; CFG.bqNam = ctx.run.nam; saveCfg(); act('bế quan bộ 2'); WIN.close();
        let n = 0; const thu = () => { if (safe(() => vienSang(['Bế quan']), false) || ++n > 10) return; setTimeout(thu, 250); }; setTimeout(thu, 300); }, 'nut-chinh');
      if (!coThe) { nutBQ.disabled = true; nutBQ.style.opacity = '.5'; } nutBQ.style.minHeight = '44px'; bq.append(nutBQ);
      if (act0 === 1) bq.append(row(btn('⚔ Đổi về Bộ 1 · Chiến đấu', () => { if (ban) { toast(ban + ': đổi sau.'); return; } const r = safe(() => G().switchLoadout(0), 'x'); CFG.bqDung = false; saveCfg(); act('đổi bộ 1'); toast(typeof r === 'string' ? r : 'Đã đổi về Bộ 1.'); CTX_RUN = null; DATA_VER++; again(); }, 'nut-phu')));
      else if (slots.length > 1) bq.append(row(btn('Chỉ đổi sang Bộ 2', () => { if (ban) { toast(ban + ': đổi sau.'); return; } const r = safe(() => G().switchLoadout(1), 'x'); act('đổi bộ 2'); toast(typeof r === 'string' ? r : 'Đã đổi sang Bộ 2.'); CTX_RUN = null; DATA_VER++; again(); }, 'nut-nho')));
      const fBq = (fold('km_bq', '🧘 Bế quan · bộ 2', act0 === 1 ? 'Đang dùng bộ bế quan ✓' : 'Bộ 2 dồn đột phá, kháng tâm ma · chạm để xem', (b) => b.append(bq)));
      const Mm = CFG.kmMau !== false ? safe(() => mauCua(ctx), null) : null; const fMau = fold('km_mau', '📘 Build mẫu' + (Mm ? ': ' + Mm.ten + ' · ' + MAU_GD[Mm.gd] : CFG.kmMau === false ? ' · đang tắt' : ''), Mm ? 'Món mục tiêu theo phái, kể cả ở bảo khố tông' + (CFG.kmBamMau ? ' · đang bám sát' : '') : CFG.kmMau === false ? 'Bật lại ở đây' : 'Chưa rõ phái · chạm để chọn', (b) => {
        b.append(batTat('Build mẫu theo tư chất (linh căn, thể chất)', () => CFG.mauTuChat !== false, (v) => { CFG.mauTuChat = v; MAU_C.k = ''; MUA.combo = null; KM_TD.bk = ''; }, 'Bật (mặc định): trong các món đáng chọn của phái, mod chọn lại 2 tâm pháp, 3 chiêu, 1 hộ thân hợp nhất với màu ô kinh mạch đã thông (do linh căn và thể chất quyết định) và với thể chất (cộng uy theo hệ, kiếm cốt, thiết cốt…). Tắt: dùng mẫu chung của phái.'));
        b.append(batTat('Dùng build mẫu theo phái', () => CFG.kmMau !== false, (v) => { CFG.kmMau = v; MAU_C.k = ''; MUA.combo = null; KM_TD.bk = ''; }, 'Bật (mặc định): lấy build mẫu của phái (từ wiki cộng đồng 0.3.2) cho cảnh giới hiện tại và kế tiếp làm định hướng. Món mẫu mua được ở tiệm tới được sẽ được xét trước khi lập build mục tiêu và có dấu 📘 ở cửa hàng; mục "📘 Build mẫu" liệt kê món mục tiêu kể cả ở bảo khố tông. Mod KHÔNG cộng điểm cho món mẫu: chỉ mua / gắn khi tính ra mạnh hơn thật. Tắt: bỏ hết phần này.', () => again()), batTat('Tự cập nhật build mẫu từ repo', () => CFG.mauRepo !== false, (v) => { CFG.mauRepo = v; if (v) safe(() => mauTaiRepo(true)); }, 'Bật (mặc định): mod tải build mẫu mới nhất từ repo GitHub của mod (mỗi 6 giờ, hoặc bấm Tải lại ở mục Build mẫu), nên sửa build mẫu không cần cài bản mod mới. Tải không được hoặc tệp hỏng thì dùng bản đã lưu lần trước, không có nữa thì dùng bản nhúng trong mod. Tắt: chỉ dùng bản đang có.'), batTat('Bám sát build mẫu', () => !!CFG.kmBamMau, (v) => { CFG.kmBamMau = v; if (v && CFG.kmMau === false) CFG.kmMau = true; CFG.kmBuild = null; MUA.combo = null; MUA.kq.clear(); MAU_C.k = ''; KM_TD.bk = ''; KM_TD.k = ''; }, 'Tắt (mặc định): build mục tiêu và Tự xếp chỉ theo sức tính thật, build mẫu chỉ để định hướng. Bật: mỗi món build mẫu (phái ở mục 📘 Build mẫu) được cộng thêm điểm khi CHỌN build mục tiêu và khi Tự xếp, nên mod ưu tiên mua / gắn món mẫu dù có món khác mạnh hơn chút. Số % hiện ra vẫn là sức thật, có thể thấp hơn hoặc âm. Món mẫu chưa bán ở tiệm tới được thì mod không mua được, vẫn xem nguồn ở mục 📘. Bật / tắt sẽ xoá build mục tiêu để lập lại.', () => again()));
        if (CFG.kmBamMau) b.append(hang('Mức bám build mẫu', 'Mỗi món build mẫu đang gắn được cộng bấy nhiêu % điểm khi chọn. Cao = bám chặt hơn, chấp nhận yếu hơn nhiều hơn.', (() => { const sl = el('select', 'padding:4px 8px'); for (const [v, t] of [[0.05, 'Nhẹ · 5%/món'], [0.15, 'Vừa · 15%/món'], [0.4, 'Chặt · 40%/món']]) { const o = el('option', null, t); o.value = String(v); if (Math.abs((CFG.kmBamMauHs || 0.15) - v) < 1e-9) o.selected = true; sl.append(o); } sl.onchange = () => { CFG.kmBamMauHs = Number(sl.value) || 0.15; CFG.kmBuild = null; MUA.combo = null; MUA.kq.clear(); KM_TD.bk = ''; KM_TD.k = ''; saveCfg(); }; return sl; })()));
        if (CFG.kmMau !== false) { const x = safe(() => mauPanel(ctx, again), null); b.append(x || el('div', S.sub, 'Không dựng được bảng build mẫu.')); } });
      if (KM_LOI) a.append(el('div', S.txt + ';color:#b03030;font-weight:600', '⚠ Xếp kinh mạch chưa xong: ' + KM_LOI));
      a.append(el('div', S.sub, 'Đang dùng: ' + (TEN_BO[act0] || 'Bộ ' + (act0 + 1)) + (CFG.kmBoRieng !== false ? '. Tự xếp, build mục tiêu, gợi ý mua đều theo hướng của bộ này (bộ khác đổi ở 🗂 Bộ kinh mạch).' : '. Bộ 1 để đánh, bộ 2 để bế quan, bộ 3 tự do.')));
      /* tm4-1115 (Huy): hướng tu riêng từng bộ + đổi bộ + đếm món trong bộ */
      let fBo = null;
      { const PH = safe(() => [...ct.schools.values()], []) || []; const BM = boMon(nv); const soMon = (i) => [...BM.values()].filter((l) => l.includes(i + 1)).length;
        fBo = (fold('km_bo', '🗂 Bộ kinh mạch · đang dùng Bộ ' + (act0 + 1), (CFG.kmBoRieng !== false ? 'Hướng tu riêng từng bộ · ' : '') + slots.length + '/3 bộ đã mở · ' + BM.size + ' món đang trong bộ' + (CFG.khoaBo !== false ? ' (tự khóa)' : ''), (b) => {
          b.append(batTat('Hướng tu riêng cho từng bộ', () => CFG.kmBoRieng !== false, (v) => { CFG.kmBoRieng = v; CFG.kmBoAct = null; safe(() => { KM_TD.k = ''; KM_TD.bk = ''; }); }, 'Bật (mặc định): mỗi bộ kinh mạch của game có Mục tiêu (Chiến đấu / Bế quan / Đột phá), Đường tu và build mục tiêu riêng. Mod nhận ra bộ đang dùng (kể cả khi bạn đổi bộ ở bảng của game) và Tự xếp, lập build, gợi ý mua đều theo hướng của bộ đó; chỉ bộ đang dùng được tự xếp. Tắt: một hướng chung cho mọi bộ như bản cũ.', () => again()));
          b.append(batTat('Tự khóa món trong các bộ', () => CFG.khoaBo !== false, (v) => { CFG.khoaBo = v; safe(khoaBuild); }, 'Bật (mặc định): món nằm trong bất kỳ bộ kinh mạch nào được khóa bằng khóa của game để không bán / nộp / ném nhầm (kể cả Nộp nhanh của game). Món rời khỏi mọi bộ thì mod mở khóa, nhưng chỉ món do mod khóa; món bạn tự khóa giữ nguyên. Bạn tự mở khóa một món thì mod không khóa lại. Đề xuất nộp / bán của mod luôn bỏ qua món trong bộ, dù bật hay tắt.', () => again()));
          /* tm4-1215 (Huy): luôn hiện đủ 3 bộ; bộ chưa mở (game: kinhMach.loadouts.length) vẫn chọn trước được hướng tu, bộ mở kế tiếp có nút mở bằng linh thạch (TT.game.unlockLoadoutSlot) */
          const soBo = Number(safe(() => L.MERIDIAN_LOADOUT_SLOTS, 0)) || 3; const daMo = Math.max(1, slots.length); const giaMo = safe(() => L.nextLoadoutCost(nv), null);
          if (CFG.kmBoRieng !== false) for (let i = 0; i < soBo; i++) { const h = boHuong(i); const dang = i === act0; const khoa = i >= daMo;
            const c = el('div', S.card + ';display:grid;gap:4px' + (dang ? ';border-left:5px solid ' + MUC.xanh : '') + (khoa ? ';opacity:.85;border-style:dashed' : ''));
            c.append(el('div', 'font-weight:700;' + F(13), 'Bộ ' + (i + 1) + (dang ? ' · đang dùng ✓' : khoa ? ' · 🔒 chưa mở khóa' : ' · đã mở') + (khoa ? '' : ' · ' + soMon(i) + ' món')));
            if (khoa) c.append(el('div', S.sub, 'Chọn trước hướng tu bên dưới: mở khóa xong mod dùng ngay hướng này.'));
            if (dang) c.append(el('div', S.sub, 'Mục tiêu ' + MT_TEN[h.muc] + ' · chỉnh ở ⚙ Cách xếp.')); else c.append(hang('Mục tiêu', null, chonNut([['chien', 'Chiến đấu'], ['bequan', 'Bế quan'], ['dotpha', 'Đột phá']], (v) => boHuong(i).muc === v, (v) => { boDatHuong(i, { muc: v }); again(); })));
            if (PH.length && !dang) c.append(hang('Đường tu', 'Dùng khi Mục tiêu là Chiến đấu. Tự nhận = phái game tính cho nhân vật.', (() => { const sel = el('select', 'padding:4px 8px'); for (const [v, t] of [['', 'Tự nhận'], ...PH.map((x) => [x.id, x.ten])]) { const o = el('option', null, t); o.value = v; if ((h.duong || '') === v) o.selected = true; sel.append(o); } sel.onchange = () => { boDatHuong(i, { duong: sel.value || null }); again(); }; return sel; })()));
            if (khoa && i === daMo) { const lt = (nv.linhThach || 0); c.append(row(btn('🔓 Mở khóa Bộ ' + (i + 1) + (typeof giaMo === 'number' ? ' · ' + num(giaMo) + ' linh thạch' : ''), () => { if (ban) { toast(ban + ': mở sau.'); return; } if (typeof giaMo === 'number' && lt < giaMo) { toast('Không đủ linh thạch (cần ' + num(giaMo) + ', có ' + num(lt) + ').'); return; } if (!window.confirm('Mở khóa Bộ ' + (i + 1) + (typeof giaMo === 'number' ? ' tốn ' + num(giaMo) + ' linh thạch' : '') + '?')) return; const r = safe(() => G().unlockLoadoutSlot(), 'x'); const n2 = (safe(() => L.loadoutsOf(runNow().nhanVat), []) || []).length; act('mở bộ ' + (i + 1)); toast(n2 > i ? 'Đã mở Bộ ' + (i + 1) + ' · ' + MT_TEN[boHuong(i).muc] + '.' : 'Chưa mở được' + (typeof r === 'string' ? ': ' + r : safe(() => TT.game.state.error, '') ? ': ' + TT.game.state.error : '') + '.'); CTX_RUN = null; DATA_VER++; again(); }, 'nut-nho'))); }
            else if (khoa) c.append(el('div', S.sub, 'Mở Bộ ' + (daMo + 1) + ' trước rồi mới mở được bộ này.'));
            if (!dang && !khoa) c.append(row(btn('Đổi sang Bộ ' + (i + 1), () => { if (ban) { toast(ban + ': đổi sau.'); return; } const r = safe(() => G().switchLoadout(i), 'x'); const e2 = typeof r === 'string' ? r : safe(() => TT.game.state.error, null); if (CFG.bqDung && i !== 1) CFG.bqDung = false; safe(boDongBo); act('đổi bộ ' + (i + 1)); toast(boAct(runNow() && runNow().nhanVat) === i ? 'Đã đổi sang Bộ ' + (i + 1) + ' · ' + MT_TEN[boHuong(i).muc] + '.' : 'Chưa đổi được' + (e2 ? ': ' + e2 : '') + '.'); CTX_RUN = null; DATA_VER++; again(); }, 'nut-nho')));
            b.append(c); }
          if (CFG.kmBoRieng === false && slots.length < soBo) b.append(el('div', S.sub, 'Mới mở ' + slots.length + '/' + soBo + ' bộ. Mở thêm ở bảng Kinh mạch của game (tốn linh thạch).')); }));
      }
      // ── chỉ số hiện tại ──
      const cs = (km) => { const b = km.biDong || {}; return { 'Linh lực': km.linhLuc || 0, 'Tốc độ': b.toc_do || 0, 'Khí huyết': (b.khi_huyet || 0) * 100, 'Hộ thể': (b.ho_the || 0) * 100, 'Đột phá': (b.dot_pha || 0) * 100, 'Kháng tâm ma': (b.khang_tam_ma || 0) * 100, 'Liễm tức': b.an_tuc || 0, 'Uy lực chiêu': (km.chieu || []).reduce((x, c) => x + (c.uyLuc || 0), 0), 'Điểm nghịch': km.diemNghich || 0 }; };
      const DV = { 'Khí huyết': '%', 'Hộ thể': '%', 'Đột phá': '%', 'Kháng tâm ma': '%' };
      // ── mục tiêu, cách tính ──
      const MT = { chien: 'Chiến đấu', bequan: 'Bế quan', dotpha: 'Đột phá' };   // 4.3: tách Đột phá khỏi Bế quan
      const mt = MT[CFG.kmMuc] ? CFG.kmMuc : (act0 === 1 ? 'bequan' : 'chien');
      // 4.3: đường tu (content.schools). Tự nhận = phái game tính cho nhân vật (character/path.styleOf)
      const PHAI = safe(() => [...ct.schools.values()], []) || []; const tuNhan = safe(() => { const st = fn('character/path', 'styleOf')(nv); return PHAI.find((x) => x.id === st || x.id === 'school.' + st)?.id || null; }, null);
      const duong = CFG.kmDuong && PHAI.some((x) => x.id === CFG.kmDuong) ? CFG.kmDuong : tuNhan; const phaiDuong = PHAI.find((x) => x.id === duong) || null; const tagDuong = new Set((phaiDuong && phaiDuong.loc && phaiDuong.loc.tag) || []);
      const hopDuong = (km) => tagDuong.size ? (km.manh || []).filter((m) => m && m.thong && (safe(() => ct.items.get(m.item)?.tag, []) || []).some((t) => tagDuong.has(t))).length : 0; const kieu = CFG.kmKieu || 'ky';
      // Nghịch (đúng code game): mỗi lượt đánh có min(40%, 4% × điểm nghịch) bị phản phệ: lượt đó không sinh linh lực, mất 5% khí huyết.
      const cheNghich = CFG.kmNghich === false ? 'cho' : (CFG.kmNghichCD || 'can');   // can: tự cân nhắc (mặc định) · tranh: luôn tránh · cho: như game
      const KHOA_MT = mt === 'dotpha' ? ['Đột phá', 'Kháng tâm ma', 'Linh lực'] : mt === 'bequan' ? ['Tốc độ', 'Linh lực', 'Uy lực chiêu'] : ['Uy lực chiêu', 'Linh lực', 'Tốc độ', 'Khí huyết', 'Hộ thể'];
      const chenh = (a2, b2) => { const A1 = cs(a2 || {}), B1 = cs(b2 || {}); let k0 = null, r0 = 0; for (const k of Object.keys(B1).filter((x) => KHOA_MT.includes(x))) { const r = (B1[k] - (A1[k] || 0)) / (Math.abs(B1[k]) + 1); if (r > r0) { r0 = r; k0 = k; } } return k0 ? k0.toLowerCase() + ' ' + num(B1[k0] - (A1[k0] || 0), 1) + (DV[k0] || '') + ' (~' + Math.round(r0 * 100) + '%)' : 'nhiều sức'; };
      const KM_OUT = el('div', 'display:grid;gap:6px'); /* 4.4.3 */
      const fCach = fold('km_tc', '⚙ Cách xếp', 'Mục tiêu: ' + MT[mt] + ' · ' + (kieu === 'ky' ? 'Kỹ' : 'Nhanh') + ' · ' + ({ can: 'tự cân nhắc nghịch', tranh: 'luôn tránh nghịch', cho: 'cho phép nghịch' })[cheNghich] + ' · tự xếp ' + (CFG.kmTuDong ? 'bật' : 'tắt'), (body) => body.append(
        hang(CFG.kmBoRieng !== false ? 'Mục tiêu (Bộ ' + (act0 + 1) + ' đang dùng)' : 'Mục tiêu', 'Chiến đấu: linh lực, uy lực chiêu, khí huyết, hộ thể (đúng cách game tự đặt mảnh), ưu tiên món hợp đường tu. Bế quan: dồn tốc độ tu luyện trước, ô còn lại lấp món chiến đấu. Đột phá: dồn đột phá, kháng tâm ma, an tức, có tỉ lệ đột phá trước → sau tính bằng hàm game. Mặc định theo bộ đang dùng.' + (CFG.kmBoRieng !== false ? ' Đổi ở đây chỉ đổi cho bộ đang dùng; bộ khác chỉnh ở mục 🗂 Bộ kinh mạch.' : ''),
          chonNut([['chien', 'Chiến đấu'], ['bequan', 'Bế quan'], ['dotpha', 'Đột phá']], (v) => mt === v, (v) => { CFG.kmMuc = v; saveCfg(); again(); })),
        ...(mt === 'chien' && PHAI.length ? [hang('Đường tu', 'Ưu tiên món kinh mạch đúng đường (theo nhãn món của game). Tự nhận: phái game tính cho nhân vật' + (tuNhan ? ' (' + (PHAI.find((x) => x.id === tuNhan)?.ten || '') + ')' : '') + '. Đường không có món kinh mạch riêng (ngự thú, khôi lỗi…) thì xếp như Chiến đấu thường.',
          (() => { const sel = el('select', 'padding:4px 8px'); for (const [v, t] of [['', 'Tự nhận'], ...PHAI.map((x) => [x.id, x.ten])]) { const o = el('option', null, t); o.value = v; if ((CFG.kmDuong || '') === v) o.selected = true; sel.append(o); } sel.onchange = () => { CFG.kmDuong = sel.value || null; saveCfg(); again(); }; return sel; })())] : []),
        hang('Cách tính', 'Nhanh: xếp từng mảnh vào chỗ tốt nhất, vài giây, hợp máy yếu. Kỹ: mỗi bước thử mọi mảnh còn lại, lâu hơn nhưng thường tốt hơn.', chonNut([['nhanh', 'Nhanh'], ['ky', 'Kỹ']], (v) => kieu === v, (v) => { CFG.kmKieu = v; saveCfg(); again(); })),
        hang('Món nghịch', 'Nghịch (theo code game): mỗi lượt đánh có 4% × điểm nghịch (tối đa 40%) bị phản phệ: lượt đó không sinh linh lực, mất 5% khí huyết. Tự cân nhắc (mặc định): bỏ nghịch nếu chỉ mất ít sức (≤ 15%), còn không thì giữ và nói rõ cái giá. Luôn tránh: không bao giờ đặt món gây nghịch. Cho phép: xếp như game.',
          chonNut([['can', 'Tự cân nhắc'], ['tranh', 'Luôn tránh'], ['cho', 'Cho phép']], (v) => cheNghich === v, (v) => { CFG.kmNghich = v !== 'cho'; CFG.kmNghichCD = v === 'cho' ? 'can' : v; saveCfg(); again(); })),
        hang('Tháo tối đa bao nhiêu món cùng lúc', 'Khi thử gắn món mới (gợi ý mua) hoặc xếp lại (Tự xếp cách Kỹ, lập build), mod được tháo tối đa chừng này món đang gắn một lúc rồi lấp lại. 1 = chỉ đổi từng món. Mặc định 2. Số càng lớn càng dễ tìm cách xếp tốt hơn nhưng tính lâu hơn (mỗi lần có giới hạn thời gian nên máy yếu có thể không xét hết). Cho phép 1–4.', soO(() => thaoMax(), (v) => { CFG.kmThaoMax = Math.round(v); KM_TD.k = ''; KM_TD.bk = ''; MUA.k = ''; MUA.combo = null; }, 1, 4, 1)),
        el('div', S.sub, '☯ Đồ ma đạo: ' + (CFG.choMa ? 'được dùng' : tongLaMa(ctx) ? 'được dùng (đang ở tông ma đạo)' : 'không gắn') + ' · công tắc ở Tự động → ⚖ Luật chung.'),
        nhom('Tự động', 
        batTat('Tự xếp khi có cách tốt hơn', () => !!CFG.kmTuDong, (v) => { CFG.kmTuDong = v; KM_TD.k = ''; }, 'Bật (mặc định): mỗi khi túi có mảnh mới, lên cảnh giới hoặc đổi tùy chọn ở đây, mod tự tính (cách Nhanh / Kỹ, mục tiêu, món nghịch như trên) và tự áp nếu tốt hơn rõ (≥ 1%) cho bộ đang dùng, tính như mọi món đã đủ lực (món mới gắn cần thời gian lĩnh ngộ). Có build mục tiêu thì ưu tiên gắn theo build; món ngoài build mà tốt hơn đồ đang gắn thì gắn tạm tới khi build vượt lên. Chỉ chạy lúc rảnh (không trận, không sự kiện, không bí cảnh). Có báo ở Tin và nút Hoàn tác.'),
        batTat('Nút Tự xếp: tự áp và tìm lại tới khi hết cách tốt hơn', () => !!CFG.kmLap, (v) => { CFG.kmLap = v; }, 'Tắt (mặc định): bấm ✨ Tự xếp tốt nhất thì mod tính 1 lần rồi chờ bạn bấm Áp dụng. Bật: mod tự áp, rồi tính lại từ cách mới, lặp tới khi không còn cách nào tốt hơn ≥ 0,1% (hoặc đủ số vòng bên dưới). Mỗi vòng chỉ áp khi tốt hơn nên không lặp mãi. Hoàn tác trả về cách xếp trước vòng đầu. Áp hỏng (vd túi đầy) thì trả lại và dừng.', () => again()),
        CFG.kmLap ? hang('Số vòng tối đa', 'Mỗi vòng = 1 lần tính (Nhanh / Kỹ như trên) + áp. Mặc định 8.', soO(() => Math.round(Number(CFG.kmLapMax) || 8), (v) => { CFG.kmLapMax = Math.round(v); }, 1, 30, 1)) : el('div', 'display:none'))));
      const fBuild = fold('km_build', '🎯 Build mục tiêu', (CFG.kmBuild ? (CFG.kmChot ? '🔒 Đã chốt' : 'Đã lập') : 'Chưa lập') + ' · lộ trình mua, giữ chốt, dự đoán tiệm', (body) => body.append(
        (MUA.combo && MUA.combo.ds && MUA.combo.ds.length) ? (() => { const c0 = ctxNow(); const nvP = safe(() => c0.run.nhanVat, null); const coP = (id2) => !!nvP && (((nvP.tuiDo || {})[id2] > 0) || (nvP.kinhMach.manh || []).some((q) => q.item === id2)); const sb = muaSoBuoc(MUA.combo, coP); const box = el('div', S.txt); box.append(el('div', 'font-weight:600', '🎯 Build mục tiêu (cả build mạnh hơn đang gắn ~' + Math.round(MUA.combo.gain * 100) + '% khi đủ lực):')); for (const x of MUA.combo.ds) { const so = (sb.get(x.id) || { so: -1 }).so; const n = so < 0 || x.oDay ? null : nguonMon(c0, x.id); const d = el('div', 'margin:3px 0 3px 6px;line-height:1.4'); d.append(el('div', 'font-weight:600', (so < 0 ? '✓ ' : 'Mua' + SO_TRON[so] + ' ') + x.ten + (so < 0 ? ' (đã có)' : ' (góp ~' + Math.round(x.dong * 1000) / 10 + '%)'))); if (so >= 0) d.append(el('div', 'font-size:11.5px;opacity:.8;padding-left:14px', x.oDay ? 'ở tiệm đang mở' + (x.gia ? ' · ' + num(x.gia) : '') : 'ở ' + nguonTxt(n))); if (n && n.slot && n.slot !== c0.run.viTri) { const b = safe(() => goBtn(c0, n.slot), null); if (b) { b.style.marginLeft = '6px'; d.append(b); } } box.append(d); } box.append(el('div', S.sub, 'Build chỉ đổi khi có build mới mạnh hơn > 10%, lên đại cảnh giới, đổi mục tiêu, hoặc khi món còn thiếu không còn mua được ở đâu.')); box.append(el('div', S.sub, 'Chú giải ở cửa hàng: Mua①②… = thứ tự nên mua (① trước), % = lũy kế so với đang gắn khi đủ lực · "(cần món sau)" = mua riêng chưa tăng, chỉ phát huy khi có món ở bước sau · ✓ = đã có · ⬆x% = món lẻ mạnh hơn (chỉ hiện khi chưa có build; có build thì món ngoài build không viền) · 🔒 = build đã chốt · giá có ~ là ước · 💊 viền cam = đan dùng được, "thương" = đan chữa thương, "máu" = đan hồi khí huyết · không bắt buộc mua.')); return box; })() : el('div', 'display:none'),
        row(btn(CFG.kmBuild ? '🔄 Lập lại build mục tiêu' : '🎯 Lập build mục tiêu', () => { CFG.kmBuild = null; MUA.combo = null; KM_TD.bk = ''; saveCfg(); act('lập lại build'); toast('Đã xoá build mục tiêu. Mod lập build mới lúc rảnh (nếu bật Tự lập lại build) hoặc khi mở cửa hàng.'); again(); }, 'nut-nho')),
        batTat('Giữ chốt build mục tiêu', () => !!CFG.kmChot, (v) => { CFG.kmChot = v; MUA.combo = null; KM_TD.bk = ''; }, 'Tắt (mặc định): build tự lập lại khi có build mới mạnh hơn > 10%, lên đại cảnh giới, đổi mục tiêu hoặc khi món còn thiếu hết nguồn. Bật: build đứng yên, mod chỉ cập nhật thông tin (món đã có ✓, nơi bán, giá, đường đi, thứ tự Mua①②…, khóa món). Món hết nguồn chỉ ghi "không còn tiệm nào tới kịp", không bị thay. Muốn đổi build thì tự bấm "Lập lại build mục tiêu". Tự xếp vẫn chạy như cũ (gắn theo build; món ngoài build mạnh hơn thì gắn tạm).'),
        batTat('Tự lập lại build khi có đồ mới', () => !!CFG.kmBuildTuDong, (v) => { CFG.kmBuildTuDong = v; KM_TD.bk = ''; KM_TD.k = ''; }, 'Bật (mặc định): khi túi có món kinh mạch mới (nhặt, mua, nhận thưởng), lên cảnh giới hoặc đổi tùy chọn ở đây, mod tự lập lại build mục tiêu từ đồ đang có + món còn thiếu + hàng ở các cửa hàng đã mở, không cần bấm "Lập lại build". Chống vòng lặp: build mới chỉ thay build cũ khi mạnh hơn > 10% (lên đại cảnh giới / đổi mục tiêu thì lập mới). Sau đó "Tự xếp" gắn theo build. Chỉ chạy lúc rảnh, mỗi lần tối đa ~5 giây.'),
        batTat('Tự khóa món trong build mục tiêu', () => CFG.khoaBuild !== false, (v) => { CFG.khoaBuild = v; safe(khoaBuild); }, 'Bật (mặc định): món thuộc build mục tiêu mà bạn đang có sẽ được khóa bằng khóa của game (biểu tượng khóa), nên không bị bán / nộp nhầm, kể cả nút Nộp nhanh của game. Món rời build thì mod mở khóa lại, nhưng chỉ những món do mod khóa; món bạn tự khóa giữ nguyên. Bạn tự mở khóa một món thì mod không khóa lại món đó. Tắt: mở khóa mọi món mod đã khóa.' + (CFG.khoaMod && CFG.khoaMod.ids && CFG.khoaMod.ids.length ? ' Đang khóa ' + CFG.khoaMod.ids.length + ' món.' : '') + (CFG.khoaMod && CFG.khoaMod.loi ? ' (Lỗi: ' + CFG.khoaMod.loi + ')' : '')),
        hang('Ngưỡng đáng mua (% mỗi 100 CH)', 'Bước mua nào tăng ít hơn mức này trên mỗi 100 CH / linh thạch thì ghi "dưới ngưỡng đáng mua". 0 = không xét.', soO(() => CFG.kmNguongMua || 0, (v) => { CFG.kmNguongMua = v; if (MUA.combo && MUA.combo.ds) for (const x of MUA.combo.ds) if (!x.co) x.khongDang = v > 0 && x.gia > 0 && (gopMon(x) * 100) / x.gia * 100 < v; safe(vdQuet); }, 0, 100, 0.1)),
        nhom('Tiệm chưa mở (dự đoán)', 
        batTat('Tính cả hàng tiệm chưa mở (dự đoán)', () => CFG.kmDuDoan !== false, (v) => { CFG.kmDuDoan = v; KE.k = ''; MUA.combo = null; KM_TD.bk = ''; }, 'Bật (mặc định): game bày hàng mỗi tiệm theo công thức cố định (kiếp, nơi, tiệm, năm), nên mod tính trước được kệ của các tiệm ở những nơi bạn đã đi qua và đưa món kinh mạch ở đó vào build mục tiêu, ghi "dự đoán năm X". Chỉ đúng trong năm đó; giá là ước; món cần Chân truyền / cấp bậc chỉ biết khi vào tiệm. Không gồm Tàng Kinh Các tông môn.' + (KE.loi ? ' (Lỗi: ' + KE.loi + ')' : '')),
        hang('Dự đoán: chỉ tiệm đi tới trong (năm)', '0 (mặc định) = chỉ tính tiệm đến kịp trước khi sang năm mới (kệ đổi mỗi năm, đến muộn hàng đã khác). Nhập số năm (vd 0.3) để chỉ tính tiệm gần hơn nữa. Tiệm bị chặn đường thì luôn bỏ.', soO(() => Number(CFG.kmDuDoanXa) || 0, (v) => { CFG.kmDuDoanXa = v; MUA.combo = null; KM_TD.bk = ''; }, 0, 1, 0.05))),
        el('div', S.sub, MUA.tt ? 'Cửa hàng lần gần nhất: đọc được ' + MUA.tt.o + ' ô, nhận ra ' + MUA.tt.nhan + ', ' + MUA.tt.mon + ' món kinh mạch chưa có, đã tính ' + MUA.tt.xong + ' · ' + MUA.tt.tot + ' món đáng lấy' + (MUA.tt.mo ? ' · ' + MUA.tt.mo + ' ô trùng hình nhiều món, bỏ qua' : '') + '. Gửi kết quả __HTT_MUA() nếu thấy sai.' : 'Chưa mở cửa hàng nào kể từ lúc tải game.'),
        (MUA.bo && MUA.bo.length) ? fold('km_muabo', '🛒 Món ở cửa hàng không được gợi ý (' + MUA.bo.length + ')', 'Phẩm cao trước · kèm lý do', (b2) => { for (const x of [...MUA.bo].sort((p2, q2) => q2.pc - p2.pc).slice(0, 25)) b2.append(el('div', S.sub, '• ' + x.ten + ': ' + x.ly)); }) : el('div', 'display:none')));
      /* tm4-1230 (Huy): bảng chỉ số cả 3 bộ, 3 cột cạnh nhau (gọn cho điện thoại). Bộ đang dùng = kinhMach.manh, bộ khác = mảnh đã lưu của bộ đó; tính bằng hàm game trên bản sao, lĩnh ngộ thật. */
      const bang3 = () => { const w = el('div', 'display:grid;gap:4px;margin-top:6px'); w.append(el('div', 'font-weight:700;' + F(13), '🗂 Chỉ số 3 bộ kinh mạch'));
        const soBo = Number(safe(() => L.MERIDIAN_LOADOUT_SLOTS, 0)) || 3; const daMo = Math.max(1, slots.length); const KQ3 = [];
        for (let i = 0; i < soBo; i++) { if (i >= daMo) { KQ3.push(null); continue; } const n3 = structuredClone(nv); if (i !== act0) n3.kinhMach.manh = ((slots[i] && (slots[i].pieces || slots[i].manh)) || []).filter((p) => p && (nv.tuiDo || {})[p.item] > 0).map((p) => ({ ...p }));
          const k3 = tinh(n3); KQ3.push(k3 ? { cs: cs(k3), so: n3.kinhMach.manh.length } : { cs: {}, so: n3.kinhMach.manh.length }); }
        const t = el('div', 'display:grid;grid-template-columns:minmax(0,1.3fr) repeat(' + soBo + ',minmax(0,1fr));gap:2px 6px;align-items:baseline;' + F(12));
        t.append(el('span', S.sub, ''));
        for (let i = 0; i < soBo; i++) t.append(el('span', 'text-align:right;font-weight:700;' + (i === act0 ? 'color:' + MUC.xanh : ''), 'Bộ ' + (i + 1) + (i === act0 ? ' ✓' : KQ3[i] ? '' : ' 🔒')));
        t.append(el('span', S.sub, 'Hướng'));
        for (let i = 0; i < soBo; i++) t.append(el('span', S.sub + ';text-align:right', CFG.kmBoRieng !== false ? MT_TEN[boHuong(i).muc] : '·'));
        t.append(el('span', S.sub, 'Số mảnh'));
        for (let i = 0; i < soBo; i++) t.append(el('span', 'text-align:right', KQ3[i] ? String(KQ3[i].so) : '–'));
        const keys = Object.keys(cs({})); for (const k of keys) { const vals = KQ3.map((x) => x ? (x.cs[k] || 0) : null); if (vals.every((v) => !v)) continue;
          const tot = /nghịch/i.test(k) ? Math.min(...vals.filter((v) => v !== null)) : Math.max(...vals.filter((v) => v !== null)); const khac = new Set(vals.filter((v) => v !== null).map((v) => Math.round(v * 10))).size > 1;
          t.append(el('span', null, k)); for (const v of vals) t.append(el('span', 'text-align:right' + (v !== null && khac && Math.abs(v - tot) < 0.05 ? ';font-weight:700;color:' + MUC.xanh : ''), v === null ? '–' : num(v, 1) + (DV[k] || ''))); }
        w.append(t, el('div', S.sub, 'Xanh đậm = bộ cao nhất hàng đó (điểm nghịch: thấp nhất). Bộ khác tính theo mảnh đã lưu lúc rời bộ đó, món đã mất không tính.')); return w; };
      const fBang = fold('km_bang', '📊 Chỉ số trước / sau', 'Bảng so sánh đầy đủ · chỉ số 3 bộ', (b2) => { b2.append(KM_OUT); if (slots.length > 1 || CFG.kmBoRieng !== false) { const x = safe(bang3, null); if (x) b2.append(x); } });
      const oKin = (km) => (km.manh || []).reduce((x, m) => x + (m && m.thong && Array.isArray(m.o) ? m.o.length : 0), 0);   // số ô đã lấp bằng mảnh thông
      const diem = (km) => { if (!km) return -1e9; const b = km.biDong || {}; const uy = (km.chieu || []).reduce((x, c) => x + (c.uyLuc || 0), 0); const lap = oKin(km) * (mt === 'bequan' ? 2 : 3);
        const chienD = (km.linhLuc || 0) + (b.toc_do || 0) * 5 + uy / 10 + (b.khi_huyet || 0) * 60 + (b.ho_the || 0) * 60 - (km.diemNghich || 0) + lap;
        if (mt === 'dotpha') return (b.dot_pha || 0) * 3000 + (b.khang_tam_ma || 0) * 400 + (b.tho || 0) * 200 + (km.linhLuc || 0) * 0.05 - (km.diemNghich || 0) * 5 + lap;
        if (mt === 'bequan') return (b.toc_do || 0) * 100000 + chienD;   // biDong.toc_do = tốc độ tu luyện (hàm tu luyện của game), sau đó mới tới sức chiến đấu
        return chienD * (1 + 0.04 * hopDuong(km)); };   // gốc: công thức tuDatManh của game
      const out = KM_OUT; /* 4.4.3: tạo trước khi vẽ mục "Chỉ số trước / sau" */
      const moc = tinh(nv); const cu = cs(moc || {});
      const veBang = (sau) => { const t = el('div', 'display:grid;grid-template-columns:1fr auto auto;gap:2px 10px;' + F(13));
        for (const k of Object.keys(cu)) { const x = cu[k], y = sau ? sau[k] : null; if (!x && !y) continue; const d = y === null ? 0 : y - x;
          t.append(el('span', null, k), el('span', 'text-align:right', num(x, 1) + (DV[k] || '')), el('span', 'text-align:right;font-weight:700;color:' + (y === null ? 'var(--muc-nhat)' : d > 0.05 ? MUC.xanh : d < -0.05 ? MUC.do : 'var(--muc-nhat)'), y === null ? '' : '→ ' + num(y, 1) + (DV[k] || ''))); }
        return t; };
      const say = el('div', S.sub); const tom = el('div', 'display:grid;gap:4px'); let KQ = null;
      // 4.2: kết quả tự xếp giữ lại khi mod vẽ lại mục (game đổi dữ liệu), đến khi kinh mạch thật đổi
      const kmKhoa = safe(() => seedKey() + '|' + JSON.stringify(nv.kinhMach.manh) + '|' + (nv.kinhMach.activeLoadout ?? ''), '');
      if (KM_GIU.k && KM_GIU.k === kmKhoa && KM_GIU.tom) { tom.replaceChildren(...KM_GIU.tom.childNodes); out.replaceChildren(...KM_GIU.out.childNodes); KQ = KM_GIU.KQ; KM_GIU.tom = tom; KM_GIU.out = out; }
      else { KM_GIU.k = ''; out.append(veBang(null)); }
      // Giải: chạy thuật toán (Nhanh / Kỹ) trên bản sao. tranhX = true: không đặt món làm phát sinh điểm nghịch.
      const M = kmMay(ctx); const giai = M.giai;   /* tm3: bộ giải chung với Tự xếp kinh mạch tự động */
      const runBtn = btn('✨ Tự xếp tốt nhất', async () => {
        if (ban) { say.textContent = ban + (document.querySelector('.ui-trade') ? ': đang mở tiệm, ra khỏi tiệm rồi bấm lại.' : ': chờ rảnh rồi tính.'); return; }
        runBtn.disabled = true; tom.replaceChildren(); act('tính kinh mạch ' + mt + ' ' + kieu + ' ' + cheNghich);
        if (CFG.kmLap) { await lapXep(); return; }   /* tm4-1145 (Huy): tự áp rồi tìm lại tới khi không còn cách tốt hơn */
        const tien = (pha) => (t) => { say.textContent = 'Đang tính' + pha + '… ' + t + ' (không đổi gì trong game)'; };
        let R; let giuNghich = null; let C0;
        try { C0 = await M.chon(tien); R = C0.R; giuNghich = C0.giuNghich; }
        catch (e) { note(e); runBtn.disabled = false; say.textContent = 'Không tính được, thử lại.'; return; }
        runBtn.disabled = false;
        const { plan, sau, moi, boNghich } = R; const tranhR = C0.tranhR;
        const hetNghich = C0.hetNghich;
        const tot = C0.tot;
        if (!tot && R.giu && !giuNghich) { out.replaceChildren(veBang(null)); runBtn.disabled = false; say.textContent = '✓ Cách đang xếp đã tốt nhất · kinh mạch đã kín ' + oKin(moc || {}) + ' ô.'; return; }
        if (!tot && giuNghich) { out.replaceChildren(veBang(null)); runBtn.disabled = false; tom.append(el('div', S.card + ';border-left:5px solid #c58a1a;display:grid;gap:4px'));
          tom.firstChild.append(el('div', 'font-weight:700;' + F(14), '✓ Cách đang xếp vẫn tốt nhất'), el('div', S.txt + ';color:#8a5a00', '⚠ Đang có ' + giuNghich.n + ' điểm nghịch: mỗi lượt đánh ' + Math.round(Math.min(0.4, 0.04 * giuNghich.n) * 100) + '% bị phản phệ (lượt đó không sinh linh lực, mất 5% khí huyết). Bỏ nghịch thì mất ' + giuNghich.mat + ', nên Mèo giữ nguyên. Muốn bỏ hẳn: ⚙ Cách xếp → Luôn tránh.'));
          say.textContent = ''; return; }
        const A0 = cs(moc || {}), B0 = cs(sau || {}); const ds = []; for (const k of Object.keys(A0)) { if (/nghịch/i.test(k)) continue; const d = (B0[k] || 0) - (A0[k] || 0); if (Math.abs(d) >= 0.05) ds.push([k, d]); }
        ds.sort((x, y) => ((y[1] > 0) - (x[1] > 0)) || (Math.abs(y[1]) / (Math.abs(A0[y[0]]) + 1) - Math.abs(x[1]) / (Math.abs(A0[x[0]]) + 1)));   // tăng trước, giảm sau
        const oThem = oKin(sau || {}) - oKin(moc || {});
        KQ = { bo: TEN_BO[act0] || 'Bộ ' + (act0 + 1), ds: ds.slice(0, 3).map(([k, d]) => k.toLowerCase() + ' ' + (d > 0 ? '+' : '') + num(d, 1) + (DV[k] || '')), nghich: tranhR ? boNghich.size : 0, het: hetNghich };
        say.textContent = tot ? '' : 'Cách đang xếp đã tốt nhất theo mục tiêu này, không cần đổi.';
        out.replaceChildren(veBang(tot ? B0 : null));
        if (!tot) return;
        const the = el('div', S.card + ';border-left:5px solid ' + MUC.xanh + ';display:grid;gap:4px'); tom.append(the);
        the.append(el('div', 'font-weight:700;' + F(14), '✨ ' + (KQ.ds.join(' · ') || 'giữ chỉ số') + (KQ.nghich ? ' · loại ' + KQ.nghich + ' món nghịch' : '') + (hetNghich ? ' · hết nghịch' : '') + (oThem > 0 ? ' · kín thêm ' + oThem + ' ô' : '')),
          el('div', S.sub, 'Mục tiêu ' + MT[mt] + ' · ' + plan.length + ' mảnh · bấm Áp dụng để đổi trong game'));
        if (mt === 'dotpha') safe(() => { const CB = fn('progress/dot_pha', 'chuanBiDotPha'); if (!CB) return; const dpOf = (manh) => { const sim = structuredClone(nv); sim.kinhMach.manh = manh.map((p) => ({ ...p })); return safe(() => CB({ ...ctx, run: { ...ctx.run, nhanVat: sim } }, { dan: [], thieuDot: 0 }), null); };   // 4.3: tính bằng hàm game trên bản sao
          const d0 = dpOf(nv.kinhMach.manh), d1 = dpOf(plan); if (!d0 || !d1 || typeof d1.tiLe !== 'number') return; const tm = (d) => d && d.tamMa ? ' · tâm ma ' + ({ thuong: 'thường', tinh_anh: 'tinh anh', boss: 'mạnh' }[d.tamMa.muc] || d.tamMa.muc) : '';
          the.append(el('div', S.txt + ';font-weight:700;color:var(--chu-do,#7a1f1a)', '🎯 Tỉ lệ đột phá ' + Math.round((d0.tiLe || 0) * 100) + '% → ' + Math.round(d1.tiLe * 100) + '%' + tm(d1) + (d1.chan ? ' · chưa đột phá được: ' + d1.chan : '')));
          if (typeof G().dotPha === 'function' && !d1.chan) the.append(row(btn('🧘 Mở màn Đột phá của game', () => { act('mở đột phá'); WIN.close(); safe(() => G().dotPha()); }, 'nut-phu'))); });
        if (C0.boMa.length) the.append(el('div', S.txt + ';color:#b8322a;font-weight:700', '🚫 Tháo đồ ma đạo: ' + C0.boMa.map((id) => itemName(ctx, id)).join(', ') + ' (mang ma khí về sơn môn dễ bị trục xuất).'));
        const nS = sau?.diemNghich || 0;
        if (nS > 0) the.append(el('div', S.txt + ';color:#8a5a00', '⚠ Còn ' + nS + ' điểm nghịch: mỗi lượt đánh ' + Math.round(Math.min(0.4, 0.04 * nS) * 100) + '% bị phản phệ (lượt đó không sinh linh lực, mất 5% khí huyết)' + (giuNghich ? '. Mod giữ lại vì bỏ nghịch thì mất ' + giuNghich.mat + '. Muốn bỏ hẳn: ⚙ Cách xếp → Luôn tránh.' : '.')));
        if (plan.some((p) => moi.has(p.item))) the.append(el('div', S.sub, 'Món mới gắn lần đầu chỉ có 50% lực, đeo lâu (lĩnh ngộ) mới đủ. Số trên đã tính theo lúc vừa gắn.'));
        { const cu = new Set(nv.kinhMach.manh.map((p) => p.item)); const them = plan.filter((p) => !cu.has(p.item)); const thao = [...cu].filter((id) => !plan.some((p) => p.item === id));   // 4.2: chỉ hiện món đổi, có ảnh
          const hangMon = (lab, ids, mau) => { if (!ids.length) return; const r = el('div', 'display:flex;flex-wrap:wrap;gap:4px 8px;align-items:center'); r.append(el('span', 'font-weight:700;color:' + mau + ';' + F(12.5), lab));
            for (const id of ids) { const m = el('span', 'display:inline-flex;align-items:center;gap:3px;' + F(12.5)); const ic = safe(() => icon(id, 20), null); if (ic) m.append(ic); m.append(document.createTextNode(itemName(ctx, id) + (moi.has(id) ? ' (mới)' : ''))); r.append(m); } out.append(r); };
          hangMon('＋ Gắn:', them.map((p) => p.item), '#2f7a3f'); hangMon('− Tháo:', thao, '#b8322a'); if (!them.length && !thao.length) out.append(el('div', S.sub, 'Chỉ xoay / dời vị trí ' + plan.length + ' mảnh.')); }
        the.append(row(btn('✓ Áp dụng', () => { KM_GIU.k = ''; apDung(plan, nv.kinhMach.manh.map((p) => ({ ...p }))); }, 'nut-chinh'), btn('Bỏ', () => { KM_GIU.k = ''; tom.replaceChildren(); out.replaceChildren(veBang(null)); }, 'nut-phu')));
        Object.assign(KM_GIU, { k: kmKhoa, tom, out, KQ }); if (!tom.isConnected) again();
      }, 'nut-chinh');
      const apDung = (plan, cuList) => { const b2 = safe(() => K.banViec(ctxNow()), null); if (b2) { toast(b2 + ': áp sau.'); return; }
        const e0 = kmApDung(plan); if (typeof e0 === 'string' || (e0 && e0.loi)) { const lo = typeof e0 === 'string' ? e0 : e0.loi + ' mảnh không gắn được' + (KM_LOI ? ' (' + KM_LOI + ')' : ''); safe(() => kmApDung(cuList)); KM_LOI = 'áp cách xếp mới hỏng: ' + lo + '. Đã trả lại như cũ.'; toast('⚠ ' + KM_LOI); act(KM_LOI); again(); return; } const loi = 0;   /* tm3-2000: hỏng thì hoàn tác, không ghi 'Xếp xong' */   /* tm3-1945: tháo từng mảnh, không tháo hết */
        CFG.kmCu = cuList; saveCfg(); act('áp kinh mạch'); CTX_RUN = null; DATA_VER++;
        const tin = 'Xếp xong ' + (KQ ? KQ.bo : '') + (KQ && KQ.ds.length ? ' · ' + KQ.ds.join(', ') : '') + (KQ && KQ.nghich ? ' · loại ' + KQ.nghich + ' món nghịch' : '') + (loi ? ' · ' + loi + ' mảnh không gắn được' : '');
        toast('✓ ' + tin); safe(() => feed('🧘 ' + tin)); again(); };
      /* tm4-1145 (Huy): Tự xếp lặp: tính → áp → tính lại từ cách mới, tới khi không còn cách tốt hơn ≥ 0,1% (tối đa CFG.kmLapMax vòng, mặc định 8).
         Hoàn tác (CFG.kmCu) trả về cách xếp TRƯỚC vòng đầu. Áp hỏng ở vòng nào thì trả về cách trước vòng đó và dừng. */
      const lapXep = async () => { const cu0 = nv.kinhMach.manh.map((p) => ({ ...p })); const maxV = Math.max(1, Math.min(30, Math.round(Number(CFG.kmLapMax) || 8))); let v = 0, d0 = null, dN = null, ly = '';
        const tien = (t) => (x) => { say.textContent = 'Vòng ' + (v + 1) + '/' + maxV + t + '… ' + x; };
        try { while (v < maxV) { const c = ctxNow(); if (!c) { ly = 'mất dữ liệu game'; break; } const b2 = safe(() => K.banViec(c), null); if (b2 || inTrip()) { ly = (b2 || 'đang ở bí cảnh') + ', dừng'; break; }
            const M2 = kmMay(c); if (!M2) { ly = 'không tính được'; break; } if (d0 === null) d0 = M2.diemThat(M2.moc);
            const C2 = await M2.chon(tien); const R2 = C2.R; const dM = M2.diem(M2.moc);
            const ich = C2.boMa.length > 0 || C2.hetNghich || R2.d > dM + Math.max(1e-6, Math.abs(dM) * 0.001);
            if (!C2.tot || !ich) { ly = v ? 'không còn cách xếp nào tốt hơn' : 'cách đang xếp đã tốt nhất'; break; }
            const truoc = c.run.nhanVat.kinhMach.manh.map((p) => ({ ...p })); const e0 = kmApDung(R2.plan);
            if (typeof e0 === 'string' || (e0 && e0.loi)) { safe(() => kmApDung(truoc)); ly = 'vòng ' + (v + 1) + ' áp hỏng (' + (typeof e0 === 'string' ? e0 : e0.loi + ' mảnh' + (KM_LOI ? ', ' + KM_LOI : '')) + '), đã trả về cách trước vòng đó'; break; }
            v++; CTX_RUN = null; DATA_VER++; const c3 = ctxNow(); dN = safe(() => { const M3 = kmMay(c3); return M3.diemThat(M3.moc); }, dN);
            await new Promise((r) => setTimeout(r, 50)); }
          if (v >= maxV) ly = 'đủ ' + maxV + ' vòng (tăng số vòng ở ⚙ Cách xếp nếu muốn tìm tiếp)';
        } catch (e) { note(e); ly = 'lỗi: ' + (e.message || e); }
        runBtn.disabled = false; KM_GIU.k = '';
        if (v > 0) { CFG.kmCu = cu0; saveCfg(); const pc = d0 && dN !== null ? Math.round((dN - d0) / Math.max(1, Math.abs(d0)) * 1000) / 10 : null;
          const tin = 'Tự xếp lặp ' + v + ' vòng' + (pc !== null ? ' · ' + (pc >= 0 ? '+' : '') + pc + '% (tính như đủ lực)' : '') + ' · ' + ly; act(tin); toast('✓ ' + tin); safe(() => feed('🧘 ' + tin + ' (Hoàn tác ở mục Kinh mạch trả về trước vòng 1)')); KM_TD.k = ''; again(); }
        else say.textContent = '✓ ' + ly.charAt(0).toUpperCase() + ly.slice(1) + '.'; };
      runBtn.style.cssText += ';display:block;width:100%;min-height:48px;font-weight:700;' + F(16);
      a.append(runBtn, say, tom);
      if (Array.isArray(CFG.kmCu) && CFG.kmCu.length) a.append(row(btn('↶ Hoàn tác lần xếp trước', () => { const cuL = CFG.kmCu; CFG.kmCu = null; apDung(cuL, nv.kinhMach.manh.map((p) => ({ ...p }))); CFG.kmCu = null; saveCfg(); }, 'nut-phu')));
      a.append(fCach, fBuild, fMau, fBo, fBq, fBang);   /* tm4: Huy muốn gọn: nút Tự xếp trên cùng, tùy chọn gom theo việc */
      a.append(giaiThich('Mod chỉ dùng mảnh đang có (túi + đang gắn), trừ món bản mệnh. Tính trên bản sao, bấm Áp mới đổi, đổi bằng đúng nút tháo / gắn mảnh của game.'));
    },
    /*@HET v_km*/
    /*@KHOI v_tim v1*/
    tim(a, ctx, again) {
      // Tìm tông môn, tìm sự kiện, ⭐ Quan tâm: đọc thẳng dữ liệu thế giới của game (sectInfo, sự kiện đang diễn, lịch hẹn)
      const nam = ctx.run.nam; const W = C('world/faction'); CFG.quanTam = CFG.quanTam || {};
      const PHAI = { dan: 'đan', am: 'nhạc', kiem: 'kiếm', khi: 'khí', phu: 'phù', tran: 'trận', phat: 'phật', ngu_thu: 'ngự thú', khoi_loi: 'khôi lỗi', the: 'thể', ma: 'ma', thi: 'thi', doc: 'độc cổ', hop_hoan: 'hợp hoan', quy: 'quỷ', hoa_phap: 'hỏa', loi_phap: 'lôi', bang_phap: 'băng', am_sat: 'ám sát' };
      const HE = { kim: 'Kim', moc: 'Mộc', thuy: 'Thủy', hoa: 'Hỏa', tho: 'Thổ', loi: 'Lôi', bang: 'Băng', phong: 'Phong', am: 'Ám', quang: 'Quang' };
      const qt = (key, ten, slot, kind, nam0) => { const on = !!CFG.quanTam[key]; return btn(on ? '⭐ Đang quan tâm' : '☆ Quan tâm', () => { if (on) delete CFG.quanTam[key]; else CFG.quanTam[key] = { ten, slot, kind, nam: nam0 ?? null }; saveCfg(); act('quan tâm ' + key); cdChay('kiem', runChecks); again(); }, on ? 'nut-phu' : 'nut-nho'); };
      const ks = [];
      // 🏪 đồ trong tiệm · 🌀 bí cảnh · 🌬 linh khí (3.1.0: gom chung một chỗ tìm)
      a.append(section('tim_tiem', '🏪 Tìm đồ trong tiệm', (b) => tiemSection(b, ctx, again), false, 'Tên món, loại, ✦ hợp linh căn · giá · nơi bán gần nhất'));
      a.append(section('tim_bc', '🌀 Tìm bí cảnh', (b) => bcSection(b, ctx, again), false, 'Cảnh giới vào được, khi nào mở, Triều Khư'));
      a.append(section('tim_lk', '🌬 Tìm chỗ linh khí', (b) => lkSection(b, ctx, again), false, 'Chỗ bế quan tu luyện nhanh nhất quanh đây'));
      // 🏯 tìm tông môn
      a.append(section('tim_tm', '🏯 Tìm tông môn', (b) => {
        const td = new Map(); for (const e of ctx.run.theGioi?.dangDien || []) if (e.id === 'world.tong_mon_tuyen_do' && e.slot) td.set(e.slot, e);
        const rows = []; for (const sl of ctx.world.slots || []) { const inf = safe(() => (ctx.world.info(sl.id).diaDanh?.loai === 'tong_mon' ? W.sectInfo(ctx, sl.id) : null), null); const p = inf?.place; if (!p || (p.an && !CFG.heLo)) continue;
          rows.push({ slot: sl.id, ten: p.ten, phai: PHAI[p.phai] || p.phai || '', he: (p.he || []).map((h) => HE[h] || h), ma: inf.evil || p.chinh_ma === 'ma', ty: travelY(ctx, sl.id), td: td.get(sl.id), qg: tenQuoc(ctx, sl.id), tang: ({ dai_tong_mon: 'Đại tông', tong_mon: 'Tông môn', mon_phai: 'Tiểu môn' })[p.tang] || '' }); }
        const q = input('🔍 Tên, phái (kiếm, thể, hợp hoan…), hệ (hỏa, mộc…)', lsGet('timTm', '')); const list = el('div', 'display:grid;gap:5px'); list.className = 'htt-list2';
        const ve = () => { lsSet('timTm', q.value); list.replaceChildren(); const t = norm(q.value);
          const kq = rows.filter((r) => !t || khopTen(r.ten + ' ' + r.phai + ' ' + r.he.join(' ') + ' ' + r.qg + ' ' + r.tang + (r.ma ? ' ma tà' : ' chính'), t)).sort((x, y) => (!!y.td - !!x.td) || ((x.ty ?? 1e9) - (y.ty ?? 1e9)));
          for (const r of kq.slice(0, 25)) { const c = card(r.ten + (r.tang ? ' · ' + r.tang : ''), (r.qg ? r.qg + ' · ' : '') + 'Phái ' + r.phai + ' · hệ ' + (r.he.join(', ') || '?') + ' · ' + (r.ma ? 'tà' : 'chính') + (r.ty !== null ? ' · ' + diMat(r.ty) : '') + (r.td ? '\n🟢 Đang tuyển đồ tới năm ' + Math.floor(r.td.denNam) + ' (còn ' + yrs(r.td.denNam - nam) + ')' : ''), r.td ? 'xanh' : null, goBtn(ctx, r.slot));
            c.append(row(qt('tm|' + r.slot, 'Tông môn ' + r.ten, r.slot, 'tm', r.td ? r.td.tuNam : null))); list.append(c); }
          if (!kq.length) list.append(el('div', S.sub, 'Không thấy tông môn nào khớp.')); if (kq.length > 25) list.append(el('div', S.sub, '… còn ' + (kq.length - 25) + ', gõ thêm để lọc.')); };
        q.addEventListener('input', () => { clearTimeout(q._t); q._t = setTimeout(ve, 200); }); b.append(q, list); ve();
        b.append(el('div', S.sub, 'Viền xanh: đang mở kỳ tuyển đồ. Phàm nhân / Luyện Khí tới đúng kỳ để thi vào.' + (CFG.heLo ? '' : ' Tông môn ẩn chỉ hiện khi bật Hé lộ.')));
      }, !ks.length, rowsCount()));
      function rowsCount() { return 'Lọc theo phái, hệ, chính / tà, kỳ tuyển đồ'; }
    },
    /*@HET v_tim*/
    /*@KHOI v_bc v1*/
    bc(a, ctx, again) {
      safe(() => nhacDau(a, ctx, 'bc'));
      if (inTrip()) { tripView(a, ctx, again); safe(() => { const w = document.createTreeWalker(a, NodeFilter.SHOW_TEXT); for (let t = w.nextNode(); t; t = w.nextNode()) if (/[\ue000-\uf8ff]/.test(t.nodeValue)) t.nodeValue = t.nodeValue.replace(/[\ue000-\uf8ff]/g, ''); }); }
      a.append(section('bc_ds', '🗺 Bí cảnh đã biết', (b) => bcSection(b, ctx, again), !inTrip(), 'Cảnh giới vào được, khi nào mở, Triều Khư, đi tới'));
    },
    /*@HET v_bc*/
    /*@KHOI v_tui v1*/
    // 4.3: túi đồ — đánh dấu Giữ / Bán được / Rác theo cảnh giới và việc dùng; mod KHÔNG tự bán hay vứt
    tui(a, ctx, again) {
      const nv = ctx.run.nhanVat; const ct = ctx.content; const cg = nv.canhGioi || 0; const K = C('character/kinh_mach'); const tui = nv.tuiDo || {};
      const loaiThu = new Set((nv.familiars || []).map((f) => f.kind)); const watch = new Set(CFG.watch || []);
      const xep = (id) => { const it = ct.items.get(id); if (!it) return null; const icg = it.canh_gioi ?? cg; const p = it.pham_cap || 0;
        if (watch.has(id)) return ['giu', 'đang canh'];
        if (it.dot_pha && (it.dot_pha.canh_gioi === cg + 1 || it.dot_pha.canh_gioi === cg)) return ['giu', 'đan đột phá cảnh giới kế'];
        if (it.tu_luyen && (it.tu_luyen.canh_gioi === undefined || it.tu_luyen.canh_gioi === cg)) return ['giu', 'đan tu luyện đúng cảnh giới'];
        if (it.cho_an && (it.cho_an.loai || []).some((k) => loaiThu.has(k))) return ['giu', 'liệu cho linh thú đang nuôi'];
        if (safe(() => K.laManh(it), false) && icg >= cg - 1) return ['giu', 'mảnh kinh mạch hợp cảnh giới'];
        if (icg >= cg) return ['giu', 'đúng hoặc trên cảnh giới'];
        if (icg < cg - 1 && p <= 2 && (it.gia || 0) <= 60 * (cg + 1)) return ['rac', 'dưới cảnh giới, phẩm thấp, rẻ'];
        return ['ban', 'dưới cảnh giới, ít dùng tới']; };
      const N = { giu: [], ban: [], rac: [] }; for (const [id, n] of Object.entries(tui)) { if (!(n > 0)) continue; const r = xep(id); if (r) N[r[0]].push({ id, n, ly: r[1], it: ct.items.get(id) }); }
      for (const k of Object.keys(N)) N[k].sort((x, y) => (y.it.gia || 0) * y.n - (x.it.gia || 0) * x.n);
      const tong = (L) => L.reduce((t, x) => t + (x.it.gia || 0) * x.n, 0);
      a.append(el('div', S.sub, Object.values(N).reduce((t, L) => t + L.length, 0) + ' loại đồ trong túi. Mod chỉ đánh dấu để dễ dọn túi, không tự bán hay vứt — bán ở tiệm, vứt bằng nút của game.'));
      const hangMon = (x) => { const r = el('div', 'display:flex;gap:6px;align-items:center;padding:3px 0;border-top:1px solid var(--vien-hud,#cbbd9f)'); const ic = safe(() => icon(x.id, 26), null); if (ic) r.append(ic);
        const t = el('div', 'flex:1;min-width:0;display:grid'); t.append(el('span', F(13), x.it.ten + ' ×' + x.n + ' · ' + (PHAM[x.it.pham_cap] || '')), el('span', S.sub, x.ly + (x.it.gia ? ' · giá gốc ' + num(x.it.gia) : ''))); r.append(t); return r; };
      const tiem = safe(() => { const near = (SHOP.idx ? [...SHOP.idx.values()].flat() : []).map((x) => ({ ...x, y: travelY(ctx, x.slot) })).filter((x) => x.y !== null && !x.rong).sort((p, q) => p.y - q.y)[0]; return near; }, null);
      if (tiem) a.append(line('🏪 Tiệm gần nhất: ' + tiem.ten + ' · ' + placeName(ctx, tiem.slot) + ' · ' + diMat(tiem.y), goBtn(ctx, tiem.slot)));
      /* tm3 (Huy): đồ không cần cho đường tu hiện tại → đề xuất Nộp (Tàng Kinh Các) / Bán. Không đụng: đồ gắn kinh mạch, bản mệnh, khóa, đang canh, đan dược, liệu linh thú, món đúng đường tu */
      safe(() => { const DS = donTuiDeXuat(ctx, { tatCa: true }); a.append(fold('tui_don', '🧹 Đề xuất nộp / bán (' + DS.length + ')', 'Món không cần cho đường tu ' + (DS.duong || 'hiện tại') + ' · bỏ chọn được từng món', (b) => {
        if (!DS.length) { b.append(el('div', S.sub, 'Không có món nào nên bỏ.')); return; } CFG.donBo = CFG.donBo || {};
        for (const x of DS) { const r0 = el('label', 'display:flex;gap:6px;align-items:center;padding:3px 0;border-top:1px solid var(--vien-hud,#cbbd9f);cursor:pointer'); const cb = el('input'); cb.type = 'checkbox'; cb.checked = !CFG.donBo[x.id]; cb.onchange = () => { if (cb.checked) delete CFG.donBo[x.id]; else CFG.donBo[x.id] = 1; saveCfg(); VD.t = 0; safe(vdQuet); };
          r0.append(cb); const ic = safe(() => icon(x.id, 24), null); if (ic) r0.append(ic); const t = el('div', 'flex:1;min-width:0;display:grid'); t.append(el('span', F(13), x.it.ten + ' ×' + x.n), el('span', S.sub, x.ly + (x.it.gia ? ' · giá gốc ' + num(x.it.gia) : ''))); r0.append(t); b.append(r0); }
        b.append(el('div', S.sub, 'Bỏ chọn món nào thì mod nhớ, không đề xuất nữa.'));
        /* tm3: nối đúng hàm game: G().shopView().sells (giá, khóa, số tối đa) + G().shopSell(id, số). Ở Tàng Kinh Các sơn môn, "bán" của game chính là Nộp vào bảo khố lấy cống hiến (có hạn mức mỗi năm). */
        const sv = safe(() => G().shopView(), null);
        if (!sv || typeof G().shopSell !== 'function') { b.append(el('div', S.sub, 'Muốn nộp / bán: mở Tàng Kinh Các (sơn môn) hoặc vào một tiệm, rồi mở lại mục này, nút sẽ hiện ở đây.')); return; }
        const nop = !!sv.offering; const dv = sv.currency === 'cong_hien' ? 'CH' : 'linh thạch'; const sells = new Map((sv.sells || []).map((x) => [x.itemId, x]));
        const L = DS.filter((x) => !CFG.donBo[x.id]).map((x) => ({ x, s: sells.get(x.id) })); const duoc = L.filter((o) => o.s && !o.s.lockedReason && o.s.count > 0); const khong = L.filter((o) => !o.s || o.s.lockedReason);
        const uoc = duoc.reduce((t, o) => t + (o.s.unitPrice || 0) * Math.min(o.s.count, o.s.maxQty || o.s.count), 0);
        b.append(el('div', S.sub, 'Đang ở ' + (sv.title || 'cửa hàng') + ': ' + duoc.length + ' món ' + (nop ? 'nộp' : 'bán') + ' được, ước ~' + num(uoc) + ' ' + dv + (khong.length ? ' · ' + khong.length + ' món nơi này không thu' : '') + (sv.offering && sv.offering.cap ? ' · bảo khố năm nay đã nhận ' + num(sv.offering.offered || 0) + '/' + num(sv.offering.cap) + ' CH' : '')));
        if (duoc.length) b.append(btn((nop ? '📥 Nộp ' : '💰 Bán ') + duoc.length + ' món đã chọn', async () => {
          const ds = duoc.map((o) => o.x.it.ten + ' ×' + Math.min(o.s.count, o.s.maxQty || o.s.count) + ' (~' + num((o.s.unitPrice || 0) * Math.min(o.s.count, o.s.maxQty || o.s.count)) + ' ' + dv + ')').join('\n');
          if (!(await hoiChac((nop ? 'Nộp ' : 'Bán ') + duoc.length + ' món ở ' + (sv.title || 'đây') + '?', ds + '\nKhông hoàn tác được. Món đang gắn kinh mạch, đã khóa, bản mệnh, đan dược không có trong danh sách.'))) return;
          let n = 0, thu = 0; const loi = [];
          for (const o of duoc) { const v2 = safe(() => G().shopView(), null); const s2 = v2 && (v2.sells || []).find((y) => y.itemId === o.x.id); if (!s2 || s2.lockedReason || !(s2.count > 0)) { loi.push(o.x.it.ten + (s2 && s2.lockedReason ? ': ' + s2.lockedReason : '')); continue; }
            const q = Math.min(s2.count, s2.maxQty || s2.count); const truoc = safe(() => ctxNow().run.nhanVat.tuiDo[o.x.id] || 0, 0);
            try { G().shopSell(o.x.id, q); } catch (e) { loi.push(o.x.it.ten + ': ' + (e && e.message || e)); continue; }
            const sau = safe(() => ctxNow().run.nhanVat.tuiDo[o.x.id] || 0, 0); if (sau < truoc) { n++; thu += (s2.unitPrice || 0) * (truoc - sau); } else loi.push(o.x.it.ten); }
          act((nop ? 'nộp ' : 'bán ') + n + ' món'); toast((nop ? 'Đã nộp ' : 'Đã bán ') + n + ' món, ~' + num(thu) + ' ' + dv + (loi.length ? '. Không ' + (nop ? 'nộp' : 'bán') + ' được: ' + loi.join('; ') : '.')); VD.t = 0; safe(vdQuet); WIN.close(); }, 'nut-chinh')); })); });
      /* tm3 (Huy): đan chữa thương / hồi khí huyết — trong túi, nên tìm gì, tìm ở đâu, cài đặt */
      safe(() => { const T = danTui(ctx); const thg = Number(nv.thuongThe) || 0;
        a.append(fold('tui_dan', '💊 Đan chữa thương / hồi máu (' + T.nThuong + ' viên chữa thương' + (T.mau.length ? ', ' + T.nMau + ' viên hồi khí huyết' : '') + ')', thg > 0 ? 'Đang thương mức ' + thg + (T.chon ? ' · nút Chữa sẽ dùng ' + itemName(ctx, T.chon.id) : ' · túi không có đan chữa dùng được') : (CFG.dan.tuMua ? 'Tự mua đan đang bật · giữ ' + (CFG.dan.giu || 0) + ' viên' : 'Tự mua đan đang tắt (bật ở dưới) · chỉ chỗ mua và viền cam trong cửa hàng'), (b) => {
          const hang = (x, ta, phu) => { const r = el('div', 'display:flex;gap:6px;align-items:center;padding:3px 0;border-top:1px solid var(--vien-hud,#cbbd9f)'); const ic = safe(() => icon(x.id, 26), null); if (ic) r.append(ic);
            const t = el('div', 'flex:1;min-width:0;display:grid'); t.append(el('span', F(13) + (x.ly ? ';color:var(--muc-nhat);text-decoration:line-through' : ''), x.it.ten + (x.n ? ' ×' + x.n : '') + ' · ' + (PHAM[x.it.pham_cap] || '') + ' · ' + ta)); for (const p of phu) if (p) t.append(el('span', S.sub, p)); r.append(t); return r; };
          b.append(el('div', 'font-weight:700;' + F(13), 'Trong túi'));
          if (!T.thuong.length && !T.mau.length) b.append(el('div', S.sub, 'Không có đan chữa thương hay hồi khí huyết.'));
          for (const x of T.thuong) b.append(hang(x, danTaThuong(x.heal), [x.ly ? '✗ ' + x.ly : null, T.chon && T.chon.id === x.id ? '→ nút Chữa / Tự Săn sẽ dùng viên này' : null]));
          for (const x of T.mau) b.append(hang(x, danTaMau(x.mau), [x.ly ? '✗ ' + x.ly : null]));
          const V = danUngVien(ctx); const coT = new Set(Object.keys(nv.tuiDo || {}).filter((k) => nv.tuiDo[k] > 0));
          b.append(el('div', 'font-weight:700;margin-top:6px;' + F(13), 'Nên tìm (dùng được ở cảnh giới này, mạnh trước)'));
          b.append(el('div', S.sub, 'Chỗ kiếm: cửa hàng Hộ đạo đã thấy trong kiếp này + lời "nghe nói" của game (tiệm gần, quái hay mang, chỗ mọc). Tiệm đổi hàng theo năm nên có thể đã hết.'));
          const nhom = (L, ta, n) => { const ds = L.filter((x) => !coT.has(x.id)).slice(0, n); if (!ds.length) { b.append(el('div', S.sub, 'Không có thêm món nào.')); return; } for (const x of ds) { const ng = danNguon(ctx, x.id, 3); b.append(hang(x, ta(x), [x.it.gia ? 'giá gốc ' + num(x.it.gia) : null, ...(ng.length ? ng : ['Chưa nghe nói chỗ nào bán quanh đây.'])])); } };
          b.append(el('div', S.sub + ';font-weight:700', '💊 Chữa thương')); nhom(V.thuong, (x) => danTaThuong(x.heal), 6);
          b.append(el('div', S.sub + ';font-weight:700', '❤ Hồi khí huyết trong trận')); nhom(V.mau, (x) => danTaMau(x.mau), 4);
          let ckT = b;
          const ck = (k, ten, mo) => { const l = el('label', 'display:flex;gap:6px;align-items:flex-start;padding:3px 0;' + F(13)); const i = document.createElement('input'); i.type = 'checkbox'; i.checked = CFG.dan[k] !== false && !!CFG.dan[k]; i.style.cssText = 'width:18px;height:18px;flex:0 0 18px'; i.onchange = () => { CFG.dan[k] = i.checked; saveCfg(); safe(vdQuet); if (k === 'tuMua') safe(again); };
            const t = el('span', 'display:grid'); t.append(el('span', '', ten), el('span', S.sub, mo)); l.append(i, t); ckT.append(l); };
          b.append(fold('tui_dan_tc', '⚙ Cài đặt đan', 'Báo hết đan · dùng đan trong trận', (b2) => { ckT = b2;
          ck('canhBao', 'Báo khi bị thương mà hết đan, hoặc sắp hết', 'Mặc định: Bật. Báo trong Hộp tin, kèm chỗ mua gần nhất mod biết.');
          { const r = el('label', 'display:flex;gap:6px;align-items:center;padding:3px 0;' + F(13)); const i = document.createElement('input'); i.type = 'number'; i.min = '0'; i.max = '99'; i.value = String(CFG.dan.min ?? 2); i.style.cssText = 'width:56px;font-size:16px'; i.onchange = () => { CFG.dan.min = Math.max(0, Math.min(99, Math.floor(Number(i.value) || 0))); saveCfg(); };
            r.append(el('span', 'flex:1', 'Sắp hết khi còn dưới (viên) · mặc định 2, 0 = chỉ báo khi bị thương mà hết'), i); ckT.append(r); }
          ck('tranDung', 'Tự Săn: cho dùng đan hồi khí huyết / linh lực trong trận', 'Mặc định: Tắt (như trước). Bật thì trận do Hộ đạo tự đánh sẽ uống đan khi khí huyết dưới 45%, linh lực dưới 30%; không dùng đan bộc phát. Đan đã uống là mất.');
          }));
          b.append(fold('tui_dan_mua', '🛒 Tự mua đan', CFG.dan.tuMua ? 'Đang bật · giữ ' + (CFG.dan.giu || 0) + ' viên' : 'Đang tắt', (b2) => { ckT = b2;
          ck('tuMua', 'Tự mua đan khi đang mở tiệm (linh thạch)', 'Mặc định: Tắt. Bật: khi bạn mở màn mua của một tiệm bán bằng linh thạch, mod tự mua đan chữa thương dùng được ở cảnh giới này (hiệu quả trên giá cao nhất) cho tới khi đủ số viên cần giữ; Tự Săn được dùng đan thì mua cả đan hồi khí huyết. Mua là mất tiền, không hoàn lại. Không mua khi chưa mở tiệm, không mua bằng cống hiến.' + (CFG.dan.loi ? ' (Lỗi lần trước: ' + CFG.dan.loi + ')' : ''));
          ck('chuaBuild', 'Chừa tiền cho build mục tiêu', 'Mặc định: Bật. Không tiêu vào số linh thạch cần để mua các món build mục tiêu bán ở chính tiệm đó.');
          { const so = (k, ten, max) => { const r = el('label', 'display:flex;gap:6px;align-items:center;padding:3px 0;' + F(13)); const i = document.createElement('input'); i.type = 'number'; i.min = '0'; i.max = String(max); i.value = String(CFG.dan[k] ?? 0); i.style.cssText = 'width:72px;font-size:16px'; i.onchange = () => { CFG.dan[k] = Math.max(0, Math.min(max, Math.floor(Number(i.value) || 0))); saveCfg(); }; r.append(el('span', 'flex:1', ten), i); ckT.append(r); };
            so('giu', 'Giữ đủ (viên) · mặc định 3', 99); so('giuLT', 'Luôn chừa lại ít nhất (linh thạch) · mặc định 200', 1e9); so('namLT', 'Chi tối đa mỗi năm (linh thạch) · mặc định 300', 1e9);
            const c2 = CFG.dan.chi; ckT.append(el('div', S.sub, 'Năm nay đã tự mua: ' + num(c2 && c2.seed === seedKey() && c2.nam === Math.floor(ctx.run.nam || 0) ? c2.lt : 0) + ' linh thạch.')); }
          }));
        })); });
      a.append(fold('tui_loai', '📦 Cả túi theo cảnh giới', 'Rác ' + N.rac.length + ' · bán được ' + N.ban.length + ' · giữ ' + N.giu.length, (a) => {
      for (const [k, ten, mo] of [['rac', '🔴 Rác (' + N.rac.length + ')', 'Dưới cảnh giới, phẩm thấp · giá gốc ~' + num(tong(N.rac))], ['ban', '🟡 Bán được (' + N.ban.length + ')', 'Không cần cho cảnh giới hiện tại · giá gốc ~' + num(tong(N.ban))], ['giu', '🟢 Giữ (' + N.giu.length + ')', 'Đang dùng / sắp dùng']])
        a.append(fold('tui_' + k, ten, mo, (b) => { const L = N[k]; if (!L.length) { b.append(el('div', S.sub, 'Không có.')); return; } for (const x of L.slice(0, 60)) b.append(hangMon(x)); if (L.length > 60) b.append(el('div', S.sub, '… còn ' + (L.length - 60) + ' loại.')); }));
      }));
      /* tm4 (Huy muốn gọn): mọi công tắc viền ở một chỗ. Khóa CFG giữ nguyên: vienMua, vienLoai, vienDon, dan.vien */
      a.append(fold('tui_vien', '🖍 Viền ở cửa hàng', 'Bật / tắt từng loại viền mod vẽ lên ô món', (b) => b.append(
        batTat('Viền món đáng mua (⬆ / Mua①②)', () => CFG.vienMua !== false, (v) => { CFG.vienMua = v; safe(vdQuet); }, 'Bật (mặc định): ở tab Đổi / Mua, mod thử từng món kinh mạch bạn chưa có (gắn vào chỗ trống hoặc tháo 1–2 món, tính như đã đủ lực) rồi lập build mục tiêu. Có build thì chỉ món thuộc build được nhãn Mua①②… theo thứ tự nên mua, món đã có hiện ✓; chưa có build thì món mạnh hơn ≥ 1% có viền xanh lá ⬆x%. Chạm một ô (điện thoại) hoặc bấm (PC) để xem lý do ở khung chi tiết của game.'),
        batTat('Viền món bị tự xếp bỏ ra (🧩)', () => CFG.vienLoai !== false, (v) => { CFG.vienLoai = v; safe(vdQuet); }, 'Bật (mặc định): món kinh mạch không nằm trong cách xếp sau lần tự xếp gần nhất có viền xanh lam chấm và nhãn 🧩 ở túi đồ, tiệm…; rê chuột / giữ ngón tay xem lý do (bị thay bằng món nào, ma khí, khác đường tu, gây nghịch). Món vừa bị bỏ ra vừa nên bán thì hiện viền xám 🧹, chú thích ghi cả hai lý do.'),
        batTat('Viền món nên nộp / bán (🧹)', () => CFG.vienDon !== false, (v) => { CFG.vienDon = v; VD.t = 0; safe(vdQuet); }, 'Bật (mặc định): ở màn có nút / tab Nộp hoặc Bán, các món trong danh sách này (đang được chọn) có viền xám nét đứt và nhãn 🧹; rê chuột / giữ ngón tay để xem lý do. Màu khác hẳn viền của Ma Tu Chỉ Nam.'),
        batTat('Viền đan dùng được (💊 / ❤)', () => CFG.dan.vien !== false, (v) => { CFG.dan.vien = v; safe(vdQuet); }, 'Bật (mặc định): viền cam đan chữa thương / hồi khí huyết dùng được ở cảnh giới này trong cửa hàng. Nhãn 💊n = đỡ n bậc thương, ❤x% = hồi x% khí huyết. Chạm 1 ô để xem lý do.'),
        el('div', S.sub, 'Chú giải: xanh lá ⬆x% / Mua①② = đáng mua · xanh lam chấm 🧩 = tự xếp bỏ ra · xám nét đứt 🧹 = nên nộp / bán · cam 💊 = đan dùng được. Không trùng màu Ma Tu Chỉ Nam.'))));
    },
    /*@HET v_tui*/
    /*@CUOI_VIEWS*/
  };
/*@KHOI the_mon v1*/

  function itemCard(ctx, it) {
    const srcs = srcMap(ctx).get(it.id) || []; const kinds = [...new Set(srcs.map((s) => SOURCE_LABEL[s.kind] || s.kind))];
    const c = card(it.ten, (PHAM[it.pham_cap] || '') + ' · ' + loaiName(it.loai) + (it.he ? ' · ' + it.he.join(', ') : '') + (it.gia ? ' · giá ' + it.gia : ''), null, null, icon(it.id, 30));
    if (it.mo_ta) c.append(el('div', S.sub, it.mo_ta));
    c.append(el('div', S.txt, 'Nguồn: ' + (kinds.join(', ') || 'chưa rõ') + (srcs.length ? ' (' + srcs.length + ' nơi)' : '')));
    const on = CFG.watch.includes(it.id);
    if (on) c.append(el('div', S.sub, 'Đang canh 🐾'));
    return c;
  }
  function enemyCard(ctx, en) {
    const drops = (en.roi || []).map((r) => r.roi_quy || r.item || r.vat).filter((x) => typeof x === 'string').map((id) => itemName(ctx, id));
    return card(en.ten, realmName(en.canh_gioi || 0, en.tieu_canh_gioi || 0) + (drops.length ? ' · rơi hiếm: ' + drops.join(', ') : ''));
  }
  function placeCard(ctx, slot) {
    const info = safe(() => ctx.world.info(slot), {}); const ty = travelY(ctx, slot);
    const c = card(placeName(ctx, slot), [info?.diaDanh?.loai, info?.quocGia, explored(ctx, slot) ? 'đã khám phá' : 'chưa khám phá', ty !== null ? diMat(ty) : ''].filter(Boolean).join(' · '));
    const here = buildHen(ctx).filter((e) => e.slot === slot && (e.biet || CFG.heLo)).slice(0, 4); for (const e of here) c.append(el('div', S.sub, '· ' + e.ten + ' · còn ' + yrs(e.hen - ctx.run.nam)));
    const g = goBtn(ctx, slot); if (g) c.append(row(g)); return c;
  }
  const watchSig = () => seedKey() + '|' + (CFG.heLo ? 1 : 0) + '|' + CFG.watch.join(',');

/*@HET the_mon*/
/*@KHOI cua_so v1*/
  // ───── CỬA SỔ RIÊNG CỦA MOD: kéo đi khắp màn hình bằng thanh tiêu đề, nhớ chỗ, nằm trên mọi màn hình game ─────
  const SIZE = { s: 360, m: 430, l: 600 };
  const WIN = {
    el: null,
    isOpen() { return !!this.el; },
    close() { hideTip(); if (this.el) { const r = this.el.querySelector('.htt-root'); if (r && r._save) safe(r._save); this.el.remove(); this.el = null; } if (FAB) { FAB.style.opacity = ''; safe(() => FAB._wake()); } },
    open(tab) {
      this.close(); ensureCss(); if (tab && OLD_TAB[tab]) { CFG.nhom = OLD_TAB[tab][0]; CFG.sub['g_' + CFG.nhom] = OLD_TAB[tab][1]; saveCfg(); }
      const vw = window.innerWidth; const vh = window.innerHeight;
      const dinhGame = () => { let b = 0; for (const e of document.querySelectorAll('button')) { if (e.closest('.htt-win')) continue; const r = e.getBoundingClientRect(); if (r.top >= 0 && r.top < 40 && r.height > 0 && r.left > window.innerWidth * 0.3) b = Math.max(b, r.bottom); } return Math.round((b || 60) + 8); };
      const dims = () => { const vw2 = window.innerWidth; const vh2 = window.innerHeight; return [Math.min(vw2 - 12, SIZE[CFG.size] || SIZE.m), Math.min(vh2 - 24, Math.max(Math.min(380, vh2 - 24), Math.round(vh2 * (CFG.size === 'l' ? 0.86 : 0.8))))]; };
      let [w, h] = dims();
      // Máy tính: chưa kéo khung lần nào thì dock bên phải, ngay dưới hàng nút trên cùng của game, chừa chỗ nút mèo ở dưới
      const dock = !CFG.winPos && thietBi() === 'pc'; let p = CFG.winPos || { x: Math.round((vw - w) / 2), y: 12 };
      if (dock) { const top = dinhGame(); h = Math.max(380, Math.min(h, vh - top - 90)); p = { x: vw - w - 10, y: top }; }
      const box = el('div', 'position:fixed;z-index:2147482000;width:' + w + 'px;height:' + h + 'px;display:flex;flex-direction:column;'
        + 'background:' + (CFG.nen === 'trong' ? 'rgba(240,233,214,.9)' : 'var(--giay,#f3ead6)') + ';border:1px solid var(--vien-muc,#6b5a45);border-radius:8px;box-shadow:0 6px 22px rgba(0,0,0,.3);overflow:hidden;font-family:"Noto Serif","Times New Roman",serif;color:var(--muc);transition:width .2s,height .2s');
      box.className = 'htt-win';
      const place = (x, y) => { const nx = Math.min(Math.max(0, x), window.innerWidth - w); const ny = Math.min(Math.max(0, y), Math.max(0, window.innerHeight - h)); box.style.left = nx + 'px'; box.style.top = ny + 'px'; return { x: nx, y: ny }; };
      place(p.x, p.y);
      const head = el('div', 'flex:0 0 auto;display:flex;align-items:center;gap:8px;padding:6px 8px;border-bottom:1px solid var(--vien-hud,#cbbd9f);cursor:grab;touch-action:none;user-select:none;-webkit-user-select:none;background:var(--nen-hud,#efe6d2)');
      head.append(el('span', 'flex:0 0 26px;height:26px;border-radius:50%;background:#a8322a url("' + FAB_CAT + '") center/cover;box-shadow:0 0 0 1.5px var(--vien-muc,#6b5a45),0 0 0 3px var(--giay,#f3ead6)'),
        el('span', 'flex:1;min-width:0;font-weight:700;color:var(--chu-do,#a31d1d);white-space:nowrap;overflow:hidden;text-overflow:ellipsis;' + F(15), NAME_FULL), (() => { const hb = el('button', 'display:none;flex:0 0 auto;border:0;border-radius:11px;padding:2px 9px;background:#a8322a;color:#fff;font-weight:700;cursor:pointer;touch-action:manipulation;' + F(12)); hb.type = 'button';   // 4.3: huy hiệu bản mới trên thanh tiêu đề
          const ve = () => { const fl = CNV.flash && Date.now() - CNV.flash < 6500; const kh = CFG.cnCho && CFG.cnCho.khan && cnLon(CFG.cnCho.ver, VER);   // 4.3.3: ✨ đã lên bản mới (6 giây) · 🔧 bản vá khẩn chờ mở lại
            hb.style.display = fl || kh ? 'inline-block' : 'none'; if (fl) { hb.textContent = '✨ Đã lên ' + VER; hb.style.background = 'linear-gradient(90deg,#c9971a,#f3d26b,#c9971a)'; hb.style.color = '#3a2a05'; hb.style.boxShadow = '0 0 8px #e8b93a'; hb.title = 'Chạm xem có gì mới'; }
            else if (kh) { hb.textContent = '🔧 Có bản vá, mở lại game'; hb.style.background = '#a8322a'; hb.style.color = '#fff'; hb.style.boxShadow = ''; hb.title = CFG.cnCho.khan; } };
          hb.addEventListener('pointerdown', (e) => e.stopPropagation()); hb.onclick = async (e) => { e.stopPropagation(); if (CNV.flash) { const c = safe(() => cnApi().co(), null) || {}; coGiMoi(c.toi === VER ? c : { moi: MOI_BAN_44 }); return; } if (CFG.cnCho && CFG.cnCho.khan && await hoiChac('Mở lại game?', '🔧 ' + CFG.cnCho.khan)) location.reload(); };
          ve(); CNV.ve.push(() => { if (hb.isConnected) ve(); }); return hb; })(), (() => { const pb = el('button', 'display:none;flex:0 0 auto;border:1px solid var(--vien-muc,#6b5a45);border-radius:12px;padding:2px 8px;background:var(--giay,#f3ead8);' + F(12.5)); pb.type = 'button';   // 4.3: nút truyền tống phù
          const ve2 = () => { const L = safe(() => phuTT(ctxNow()), []) || []; pb.style.display = L.length ? 'inline-block' : 'none'; if (L.length) { pb.textContent = '🌀 ' + L.reduce((t, x) => t + x.n, 0); pb.title = 'Truyền tống phù: ' + L.map((x) => x.ten + ' ×' + x.n).join(', '); } };
          pb.addEventListener('pointerdown', (e) => e.stopPropagation()); pb.onclick = (e) => { e.stopPropagation(); const ctx = ctxNow(); const L = safe(() => phuTT(ctx), []) || []; if (!L.length) return ve2(); if (L.length === 1) dungPhuTT(ctx, L[0]); else { for (const l of [...LIVE]) safe(() => l.open && l.open('th', 'qd')); } };
          ve2(); WIN._ve2 = ve2; return pb; })(), el('span', S.sub + ';flex:0 0 auto', '⠿'));
      const gy = null; // nút Góp ý chuyển hẳn vào Thêm → Cảm ơn (tránh bấm nhầm cạnh ✕)
      const x = btn('✕', () => WIN.close(), 'nut-nho'); x.style.padding = '4px 11px'; x.setAttribute('aria-label', 'Đóng mod'); head.append(x);
      const body = el('div', 'flex:1 1 auto;min-width:0;min-height:0;overflow-y:auto;overflow-x:hidden;-webkit-overflow-scrolling:touch;overscroll-behavior:contain;scroll-behavior:auto' + (CFG.nen === 'trong' ? ';background:rgba(240,233,214,.55)' : '')); body.className = 'htt-body'; body.addEventListener('scroll', hideTip, { passive: true });
      const side = CFG.boCuc === 'trai' && w >= 380; const foot = el('div', side ? 'flex:0 0 78px;overflow-y:auto;border-right:1px solid var(--vien-hud,#cbbd9f)' : 'flex:0 0 auto');
      let d = null; let cham0 = 0, chamXY = null;
      // 4.1.1: chạm đúp (máy tính: nhấp đúp) thanh tiêu đề → khung về giữa màn hình
      const veGiua = () => { if (Date.now() - (WIN._giua || 0) < 600) return; WIN._giua = Date.now(); CFG.winPos = null; saveCfg(); act('khung về giữa'); WIN.open(); };
      head.addEventListener('dblclick', (e) => { if (!e.target.closest('button')) veGiua(); });
      head.addEventListener('pointerup', (e) => { if (e.target.closest('button')) return; const t = Date.now(); const xy = [e.clientX, e.clientY];
        if (t - cham0 < 350 && chamXY && Math.abs(xy[0] - chamXY[0]) < 24 && Math.abs(xy[1] - chamXY[1]) < 24) { cham0 = 0; veGiua(); return; } cham0 = t; chamXY = xy; });
      head.addEventListener('pointerdown', (e) => { if (e.target.closest('button')) return; d = { x: e.clientX, y: e.clientY, bx: box.offsetLeft, by: box.offsetTop }; safe(() => head.setPointerCapture(e.pointerId)); head.style.cursor = 'grabbing'; });
      head.addEventListener('pointermove', (e) => { if (!d) return; CFG.winPos = place(d.bx + e.clientX - d.x, d.by + e.clientY - d.y); });
      const end = () => { if (d) { d = null; head.style.cursor = 'grab'; saveCfg(); } };
      head.addEventListener('pointerup', end); head.addEventListener('pointercancel', end);
      if (side) { const mid = el('div', 'flex:1 1 auto;display:flex;min-height:0'); mid.append(foot, body); box.append(head, mid); } else box.append(head, body, foot);
      document.body.append(box); this.el = box; if (FAB) { FAB.style.opacity = '.5'; safe(() => FAB._wake()); }
      render(body, foot); if (side) { const n = foot.querySelector('.htt-nav'); if (n) { n.style.borderTop = '0'; n.style.height = '100%'; n.style.alignContent = 'start'; } }
      // xoay màn hình, thanh địa chỉ ẩn hiện, bàn phím bật: khung tự dời vào trong, không lệch
      const keep = () => { if (WIN.el !== box) return; [w, h] = dims(); if (dock && !CFG.winPos) { const top = dinhGame(); h = Math.max(380, Math.min(h, window.innerHeight - top - 90)); box.style.left = (window.innerWidth - w - 10) + 'px'; box.style.top = top + 'px'; box.style.width = w + 'px'; box.style.height = h + 'px'; return; } box.style.width = w + 'px'; box.style.height = h + 'px'; place(box.offsetLeft, box.offsetTop); }; box._keep = keep;
    },
    toggle(tab) { if (this.isOpen()) this.close(); else this.open(tab); },
  };
  document.addEventListener('keydown', (e) => { if (!WIN.el || e.ctrlKey || e.metaKey || e.altKey || !safe(() => WIN.el.matches(':hover'), false)) return;
    const t = e.target; if (t && (t.tagName === 'INPUT' || t.tagName === 'TEXTAREA' || t.isContentEditable)) return; const k = e.key.toLowerCase();
    const gs = GROUPS.filter((g) => g.items.some((it) => itemShown(it, ctxNow()))); let g = null, it = null;
    if (k === 'escape') { e.preventDefault(); e.stopPropagation(); WIN.close(); return; }
    if (/^[1-5]$/.test(k) && gs[+k - 1]) { g = gs[+k - 1].k; it = CFG.sub['g_' + g] || null; }
    else if (k === 'q' || k === 'e') { const gr = gs.find((x) => x.k === CFG.nhom) || gs[0]; const its = gr.items.filter((x) => itemShown(x, ctxNow())); const i = Math.max(0, its.findIndex((x) => x.k === CFG.sub['g_' + gr.k]));
      g = gr.k; it = its[(i + (k === 'e' ? 1 : its.length - 1)) % its.length].k; }
    if (!g) return; e.preventDefault(); e.stopPropagation(); act('phím ' + k); for (const l of [...LIVE]) safe(() => l.open && l.open(g, it)); }, true);
  const keepWin = () => { if (WIN.el && WIN.el._keep) safe(WIN.el._keep); };
  window.addEventListener('resize', keepWin); window.addEventListener('orientationchange', () => setTimeout(keepWin, 300)); if (window.visualViewport) window.visualViewport.addEventListener('resize', keepWin);
  // Chạm ra ngoài khung mod (bản đồ, thanh game…) thì khung tự thu vào nút nổi. Hộp thoại của game mở từ mod không tính.
  document.addEventListener('pointerdown', (e) => {
    if (!CFG.an || !WIN.el || !e.isTrusted || e.pointerType === 'mouse') return; const t = e.target;   // chuột (máy tính): không tự thu
    if (WIN.el.contains(t) || (FAB && FAB.contains(t)) || (TIP && TIP.contains(t))) return;
    if (t.closest && t.closest('.ui-modal-backdrop,.ui-modal,[role="dialog"]')) return;
    act('chạm ngoài: thu khung'); WIN.close();
  }, true);
  // Phím tắt trên máy tính (mặc định T): không chạy khi đang gõ chữ hay giữ Ctrl / Alt / ⌘
  // Phím game đang dùng (đọc từ code game): không cho gán để khỏi xung đột
  // đọc từ code game: phím mở bảng (K, I nhân vật · J nhật ký · T thế cục · N nhân mạch · P ngự linh · M bản đồ · C chú giải · G ghi chú) và hành động (B bế quan · D đột phá · L luyện chế · O cấu hình · H trạng thái · V tỉ thí)
  const PHIM_GAME = new Set(['k', 'i', 'j', 't', 'n', 'p', 'm', 'c', 'g', 'b', 'd', 'o', 'h', 'v', 'a', 'e', 'r', 'u', 'l', 'x', 'enter', ' ', 'escape', 'tab', 'delete', 'backspace', 'arrowup', 'arrowdown', 'arrowleft', 'arrowright', 'home', 'end']);
  let GAN_PHIM = null;   // đang chờ người chơi bấm phím mới
  window.addEventListener('keydown', (e) => {
    if (GAN_PHIM) { const k = String(e.key).toLowerCase(); e.preventDefault(); e.stopPropagation();
      if (k === 'escape') { GAN_PHIM(null); return; }
      if (e.ctrlKey || e.altKey || e.metaKey || k.length !== 1 || PHIM_GAME.has(k)) { toast('Phím "' + e.key + '" game đang dùng hoặc không hợp lệ. Chọn phím chữ / số khác.'); return; }
      GAN_PHIM(k); return; }
    if (!CFG.phim || e.ctrlKey || e.altKey || e.metaKey || e.repeat) return;
    const t = e.target; if (t && (t.isContentEditable || /INPUT|TEXTAREA|SELECT/.test(t.tagName))) return;
    if (String(e.key).toLowerCase() !== CFG.phim) return;
    if (['q', 'e'].includes(CFG.phim) && safe(() => !!TT.state().run?.tran, false)) return;   // trong trận: Q là phím đánh của game, mod nhường
    if (document.querySelector('.ui-modal-backdrop')) return;   // đang mở hộp thoại của game
    e.preventDefault(); act('phím tắt'); safe(() => WIN.toggle());
  });

/*@HET cua_so*/
/*@KHOI nut_noi v1*/
  // ───── NÚT NỔI 🐾: chạm để mở, kéo để dời; nhớ chỗ; không che khi đang kéo bản đồ ─────
  let FAB = null; let UNREAD = 0;
  // Nút nổi: cuộn tranh thủy mặc, mèo ngó qua trục trên. Luôn hiện rõ (không tự mờ, không nép cạnh). Chạm mở / đóng, kéo để dời, thả đâu nằm đó.
  const FAB_CAT = 'data:image/svg+xml,' + encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 48 48"><circle cx="24" cy="24" r="24" fill="#a8322a"/><circle cx="24" cy="24" r="21.8" fill="none" stroke="#f4ecd8" stroke-width="2.4"/><path d="M33.5 26 Q35.5 17 39.5 14.5 Q42.6 13.4 42.4 16.8 Q41.6 21 38 27Z" fill="#f6efdc" stroke="#2b2b2b" stroke-width="1"/><path d="M39 15.2 q1.2 -.8 2.4 .2 M38.2 17.4 q1.4 -.6 2.6 .4" stroke="#2b2b2b" stroke-width=".5" fill="none"/><path d="M11.5 15 L13.2 6.5 L19.6 12.2 Q23.4 11.3 27.2 12.2 L33.6 6.5 L35.3 15 Q38.5 20 37.4 26 Q36 34 23.4 35 Q10.8 34 9.4 26 Q8.4 20 11.5 15Z" fill="#f6efdc" stroke="#2b2b2b" stroke-width="1.1" stroke-linejoin="round"/><path d="M14 9.4 L15 13.8 L17.9 12.1Z M32.8 9.4 L31.8 13.8 L28.9 12.1Z" fill="#e79aa0"/><path d="M12 16 Q15.5 13.4 18 16.8 Q15 17.6 12.6 20Z" fill="#2b2b2b" opacity=".85"/><path d="M29.4 13.2 Q33.6 12.8 35 17 Q32 16.2 29.8 15.8Z" fill="#d98a3a"/><path d="M14.2 18.6 Q17.4 16.8 20.2 18.4 Q18.2 19.2 16.4 20.6 Q15 21.6 13.8 23.2 Q13.6 20.6 14.2 18.6Z M32.6 18.6 Q29.4 16.8 26.6 18.4 Q28.6 19.2 30.4 20.6 Q31.8 21.6 33 23.2 Q33.2 20.6 32.6 18.6Z" fill="#9a9488"/><path d="M15.4 24.2 Q18.2 21 21 24.2 M25.8 24.2 Q28.6 21 31.4 24.2" fill="none" stroke="#2b2b2b" stroke-width="1.7" stroke-linecap="round"/><ellipse cx="14" cy="27.6" rx="2.1" ry="1.3" fill="#e79aa0" opacity=".85"/><ellipse cx="32.8" cy="27.6" rx="2.1" ry="1.3" fill="#e79aa0" opacity=".85"/><path d="M22.3 26.9 H24.5 L23.4 28.1Z" fill="#e2848c"/><path d="M20.2 28.6 Q21.8 31.2 23.4 28.4 Q25 31.2 26.6 28.6" fill="#c8434e" stroke="#5a2a2a" stroke-width=".6" stroke-linejoin="round"/><path d="M7.6 25.6 L13 26.4 M8 28.4 L13 28 M39.2 25.8 L34 26.6" stroke="#6b6558" stroke-width=".8" stroke-linecap="round"/><rect x="11.5" y="33.2" width="23.5" height="4.2" rx="1" fill="#f3e6c2" stroke="#7a5a2e" stroke-width=".6"/><rect x="9.8" y="32.4" width="2.6" height="5.8" rx="1" fill="#5a3a22"/><rect x="34.2" y="32.4" width="2.6" height="5.8" rx="1" fill="#5a3a22"/><circle cx="23.3" cy="35.3" r="1.3" fill="#b8322a"/><path d="M20.8 37.6 Q21.8 42.4 23.4 44 Q25 42.4 26 37.6Z" fill="#fbf6e8" stroke="#cfc4a6" stroke-width=".4"/></svg>');
  let FAB_RS = null; let FAB_T = null;
  const fabTouch = () => safe(() => matchMedia('(pointer:coarse)').matches, false);
  // mở màn Luyện chế của game: đúng hàm nút "Luyện chế" của game gọi (game.luyenChe); dự phòng bấm nút đó
  const openLuyenChe = () => { WIN.close(); setTimeout(() => { act('mở luyện chế');
    const ok = safe(() => { const gm = TT.game; if (typeof gm.luyenChe !== 'function') return false; gm.luyenChe(); return true; }, false);
    setTimeout(() => { if (!document.querySelector('.luyen-che')) { if (!WIN.el) WIN.open(); } if (!document.querySelector('.luyen-che')) toast('Game chưa cho mở Luyện chế lúc này (đang có sự kiện, đang trong trận, hoặc chưa có đồ nghề / chỗ luyện). Xong việc rồi bấm lại, hoặc nhấn phím L.'); }, 450);
    if (!ok) { const b = [...document.querySelectorAll('button')].find((x) => /^Luyện chế/.test((x.textContent || '').trim()) && !x.closest('.htt-win')); if (b && !b.disabled) b.click(); else { WIN.open(); toast('Mở Luyện chế của game (phím L) để chế.'); } } }, 60); };
  function mountFab() {
    if (FAB) { FAB.remove(); FAB = null; }
    if (FAB_RS) { window.removeEventListener('resize', FAB_RS); FAB_RS = null; }
    if (!CFG.fab || !document.body) return;
    const S0 = Math.round(42 * (Number(CFG.fabCo) || 1));
    const b = el('button', 'position:fixed;left:0;top:0;z-index:2147482100;width:' + S0 + 'px;height:' + S0 + 'px;border-radius:50%;padding:0;border:0;'
      + 'background:#a8322a url("' + FAB_CAT + '") center/cover no-repeat;color:transparent;font-size:1px;box-shadow:0 0 0 1.5px #3a2a1c,0 2px 6px rgba(0,0,0,.45);'
      + 'touch-action:none;user-select:none;-webkit-user-select:none;-webkit-tap-highlight-color:transparent;cursor:grab;will-change:transform;transition:opacity .2s', '護');
    const dot = el('span', 'position:absolute;top:-6px;right:-6px;min-width:19px;height:19px;padding:0 4px;box-sizing:border-box;border-radius:10px;background:#c0221a;color:#fff;font:700 12px/19px Georgia,serif;text-align:center;box-shadow:0 0 0 1.5px #f4ecd8,0 1px 3px rgba(0,0,0,.5);display:none;pointer-events:none');
    b.append(dot); b._dot = dot;
    const cdot = el('span', 'position:absolute;bottom:-3px;left:-3px;width:10px;height:10px;border-radius:50%;background:#3d8a4a;box-shadow:0 0 0 1.5px #f4ecd8;display:none;pointer-events:none'); cdot.title = 'Đã tải sẵn bản mới'; b.append(cdot); b._cn = cdot; setTimeout(() => safe(cnDotVe), 0);   /* 4.6 */
    b.type = 'button'; b.title = NAME + (CFG.phim ? ' (phím ' + String(CFG.phim).toUpperCase() + ')' : ''); b.setAttribute('aria-label', NAME);
    const clamp = (p) => ({ x: Math.min(Math.max(2, p.x), window.innerWidth - S0 - 2), y: Math.min(Math.max(2, p.y), window.innerHeight - S0 - 2) });
    let pos = clamp(CFG.fabPos || { x: window.innerWidth - S0 - 10, y: Math.round(window.innerHeight * 0.55) });
    const paint = () => { b.style.transform = 'translate3d(' + pos.x + 'px,' + pos.y + 'px,0)'; b.style.opacity = WIN.el ? '.6' : ''; b.style.zIndex = WIN.el ? '2147481900' : '2147482100';   // khung mod mở thì nút nằm dưới khung, không che chữ
      clearTimeout(FAB_T); if (fabTouch() && !WIN.el) FAB_T = setTimeout(() => { if (FAB === b && !WIN.el) b.style.opacity = '.4'; }, 5000); };   // điện thoại: 5 giây không dùng thì mờ bớt; máy tính: không mờ
    b._wake = paint;
    let st = null;
    b.addEventListener('pointerdown', (e) => { b.style.opacity = WIN.el ? '.6' : ''; clearTimeout(FAB_T); st = { x: e.clientX, y: e.clientY, px: pos.x, py: pos.y, drag: false }; safe(() => b.setPointerCapture(e.pointerId)); e.preventDefault(); });
    b.addEventListener('pointermove', (e) => {
      if (!st) return; const dx = e.clientX - st.x; const dy = e.clientY - st.y;
      if (!st.drag && Math.hypot(dx, dy) > 8) { st.drag = true; b.style.cursor = 'grabbing'; }
      if (st.drag) { pos = clamp({ x: st.px + dx, y: st.py + dy }); paint(); }
    });
    const up = () => {
      if (!st) return; const drag = st.drag; st = null; b.style.cursor = 'grab';
      if (drag) { CFG.fabPos = pos; saveCfg(); paint(); return; }        // thả ở đâu nằm ở đó, không tự nhảy về góc
      const tins = !WIN.el && CFG.bao !== 'tat' ? notiList().filter((x) => notiShow(x) && !x.seen && (x.lv === 'do' || CFG.bao === 'tat_ca')) : []; const coTin = tins.length > 0;
      if (coTin) { const o = tins.length === 1 && tins[0].open; if (o) { CFG.nhom = o[0]; CFG.sub['g_' + o[0]] = o[1]; } else { CFG.nhom = 'td'; CFG.sub['g_td'] = 'hop'; } saveCfg(); }   // có dấu ! thì mở thẳng Hộp tin
      safe(() => WIN.toggle(coTin ? null : shopOpts() ? 'dh' : null));       // chạm 1 lần mở, chạm lần nữa đóng
    };
    b.addEventListener('pointerup', up); b.addEventListener('pointercancel', () => { st = null; });
    FAB_RS = () => { pos = clamp(pos); paint(); }; window.addEventListener('resize', FAB_RS);
    paint(); document.body.append(b); FAB = b; autoBadge(); notiPaint();
  }

  function lookupUI(a, ctx, opts, after) {
    a.append(el('div', S.sub, 'Gõ tên món, quái hoặc người muốn hỏi. Hỏi xong, câu trả lời ghi vào Nhật ký và đánh dấu trên bản đồ.'));
    const q = input('🔍 Muốn hỏi về… (vd: kiếm, hổ, đan)', lsGet('dhq', '')); const res = el('div', 'display:grid;grid-template-columns:minmax(0,1fr);gap:5px');
    const all = [].concat(
      (opts.items || []).map((x) => ({ k: 'item', id: x.itemId, ten: itemName(ctx, x.itemId), loai: 'Món · ' + loaiName(x.kind), fee: x.fee })),
      (opts.owned || []).map((x) => ({ k: 'owned', id: x.itemId, ten: itemName(ctx, x.itemId), loai: 'Đồ đang có (hỏi chỗ bán được giá)', fee: x.fee })),
      (opts.enemies || []).map((x) => ({ k: 'enemy', id: x.id, ten: x.name, loai: 'Quái · ' + realmName(x.realm || 0, 0).replace(/ Sơ kỳ$/, ''), fee: x.fee })),
      (opts.people || []).map((x) => ({ k: 'person', id: x.id, ten: x.name || x.ten || x.id, loai: 'Người', fee: x.fee })),
      (opts.topics || []).map((x) => ({ k: 'topic', id: x.id, ten: x.name || x.id, loai: 'Chủ đề', fee: x.fee })));
    const draw = () => {
      lsSet('dhq', q.value); res.replaceChildren(); const nq = norm(q.value);
      const score = (x) => { const t = norm(x.ten); return t.startsWith(nq) ? 0 : t.includes(nq) ? 1 : 2; };
      const hit = all.filter((x) => !nq || khopTen(x.ten + ' ' + x.loai, nq)).sort((x, y) => score(x) - score(y)).slice(0, 30);
      if (!hit.length) res.append(el('div', S.sub, 'Tiệm này không biết chuyện đó.'));
      for (const x of hit) res.append(card(x.ten, x.loai + ' · phí ' + (x.fee ? num(x.fee) + ' linh thạch' : 'miễn phí'), null, btn('Hỏi', () => {
        const r = safe(() => TT.game.shopLookup(x.k, x.id), 'lỗi'); toast(typeof r === 'string' && r ? r : 'Đã hỏi về ' + x.ten + '. Xem Nhật ký và bản đồ.'); if (after) after();
      }, 'nut-chinh'), x.k === 'item' || x.k === 'owned' ? icon(x.id, 28) : null));
    };
    let qt = null; q.oninput = () => { clearTimeout(qt); qt = setTimeout(() => safe(draw), 200); }; a.append(q, res); draw();
  }
  // Cửa sổ nhanh của mod (nằm trên mọi màn hình game, kể cả trong tiệm)
  let POP = null;
  function popup(title, build) {
    if (POP) POP.remove();
    const wrap = el('div', 'position:fixed;left:50%;transform:translateX(-50%);bottom:max(12px,env(safe-area-inset-bottom));width:min(94vw,460px);max-height:72vh;z-index:2147482500;'
      + 'background:var(--giay,#f3ead6);border:2px solid var(--chu-do,#a31d1d);border-radius:10px;box-shadow:0 6px 24px rgba(0,0,0,.4);display:flex;flex-direction:column;'
      + 'touch-action:pan-y;overscroll-behavior:contain;-webkit-text-size-adjust:100%');
    const head = el('div', 'display:flex;align-items:center;gap:8px;padding:8px 10px;border-bottom:1px solid var(--vien-muc)');
    const pic = el('span', 'flex:0 0 26px;height:26px;border-radius:50%;background:#a8322a url("' + FAB_CAT + '") center/cover;border:1px solid #c8961e');
    head.append(pic, el('span', 'flex:1;font-weight:700;color:var(--chu-do,#a31d1d);' + F(14), title), btn('Đóng', () => { wrap.remove(); POP = null; }, 'nut-nho'));
    const body = el('div', 'overflow-y:auto;-webkit-overflow-scrolling:touch;padding:8px;display:grid;gap:6px');
    wrap.addEventListener('touchmove', (e) => { if (e.touches && e.touches.length > 1) e.preventDefault(); e.stopPropagation(); }, { passive: false });
    wrap.append(head, body); document.body.append(wrap); POP = wrap;
    try { build(body); } catch (e) { note(e); body.append(el('div', S.sub, 'Lỗi: ' + (e.message || e))); }
  }
  const shopOpts = () => { const o = safe(() => TT.game.shopLookupOptions(), null) || {}; return ['topics', 'items', 'enemies', 'owned', 'people'].some((k) => (o[k] || []).length) ? o : null; };

/*@HET nut_noi*/
/*@KHOI bao_ve_mat v1*/
  // ───── BẢO VỆ MẮT: lớp phủ trong suốt (không bắt sự kiện chạm) ─────
  let EYE = null;
  let EYE2 = null;
  function applyEye() {
    if (!document.body) return;
    const h = new Date().getHours(); const auto = CFG.demTuDong && (h >= 19 || h < 6);
    const dem = Math.max(CFG.dem || 0, auto ? 2 : 0); const loc = Math.max(CFG.loc || 0, auto ? 2 : 0);
    const mk = () => { const e = el('div', 'position:fixed;inset:0;pointer-events:none;z-index:2147483000;transition:background-color .4s,opacity .4s'); e.setAttribute('aria-hidden', 'true'); document.body.append(e); return e; };
    // Lọc ánh sáng xanh: nhân màu cam ấm lên màn hình, kênh xanh dương giảm mạnh, kênh đỏ giữ nguyên (giống Night Shift)
    // điểm trắng theo nhiệt độ màu (bảng RGB vật đen chuẩn): Nhẹ 5000K, Vừa 4000K, Mạnh 3400K (mức đêm hay dùng của f.lux / Night Shift)
    if (loc) { if (!EYE) EYE = mk(); EYE.style.mixBlendMode = 'multiply'; EYE.style.backgroundColor = ['', 'rgb(255,228,206)', 'rgb(255,209,163)', 'rgb(255,193,132)'][loc]; }
    else if (EYE) { EYE.remove(); EYE = null; }
    // Chế độ đêm: giảm độ sáng chung, không đổi màu
    // giảm độ sáng 10 / 20 / 30%: tối hơn nữa thì chữ mất tương phản, mắt phải căng hơn
    if (dem) { if (!EYE2) EYE2 = mk(); EYE2.style.mixBlendMode = 'normal'; EYE2.style.backgroundColor = 'rgba(0,0,0,' + [0, 0.1, 0.2, 0.3][dem] + ')'; }
    else if (EYE2) { EYE2.remove(); EYE2 = null; }
  }
  setInterval(() => { if (CFG.demTuDong) safe(applyEye); }, 10 * 60 * 1000);

  function xuatLoi() {
    const parts = Object.keys(NEEDS).map((k) => k + ': ' + (missing(k).length ? 'TẮT (' + missing(k).join(', ') + ')' : 'ổn'));
    let txt = diagText(parts) + '\n\n=== MÁY ===\n' + navigator.userAgent + '\nMàn hình ' + window.innerWidth + '×' + window.innerHeight + ' · tỉ lệ ' + (window.devicePixelRatio || 1)
      + '\nBản game: ' + safe(() => TT.gameVersion, '?') + ' · Bản mod: ' + VER + '\n\n=== LỖI ĐÃ GHI ===\n' + safe(() => window.__HTT_CN.baoLoi(''), '') + '\n\n=== TỰ KIỂM ===\n' + parts.join('\n') + '\n\n=== PHẦN ĐANG TẮT ===\n' + (Object.entries(DISABLED).map(([k, v2]) => k + ': ' + v2).join('\n') || 'không') + '\n\n=== CÀI ĐẶT MOD ===\n' + safe(() => JSON.stringify(CFG), '');
    if (CFG.loiKemSave !== false) txt += '\n\n=== FILE SAVE (nạp bằng Cấu hình → Nạp tiến trình) ===\n' + safe(() => TT.game.exportSave(), '(không lấy được)');
    const d0 = new Date(); const p2 = (n) => String(n).padStart(2, '0'); const name = 'bao-loi-ho-tro-tan-thu-' + d0.getFullYear() + '-' + p2(d0.getMonth() + 1) + '-' + p2(d0.getDate()) + '-' + p2(d0.getHours()) + p2(d0.getMinutes()) + '.txt';
    try { const u = URL.createObjectURL(new Blob([txt], { type: 'text/plain;charset=utf-8' })); const l = document.createElement('a'); l.href = u; l.download = name; document.body.append(l); l.click(); l.remove(); setTimeout(() => URL.revokeObjectURL(u), 60000);
      act('xuất file báo lỗi'); toast('Đã tạo "' + name + '" (thư mục Tải về). Gửi vào nhóm Facebook hoặc Discord kèm 1 câu đang làm gì thì lỗi.'); }
    catch (e) { safe(() => navigator.clipboard.writeText(txt)); toast('Máy không cho lưu file: đã chép nội dung, dán vào tin nhắn gửi nhóm.'); }
  }
  function diagText(parts) {
    const run = runNow(); const nv = run?.nhanVat;
    const cfg = { ...CFG, watch: CFG.watch.length + ' món', fabPos: undefined, winPos: undefined };
    return ['=== Nhật ký ' + NAME + ' ' + VER + ' ===', 'Thời điểm: ' + new Date().toString(), 'Game: ' + safe(() => TT.gameVersion, '?') + ' · api ' + safe(() => TT.apiVersion, '?') + ' · ' + location.host,
      'Thiết bị: ' + navigator.userAgent + ' · màn ' + window.innerWidth + 'x' + window.innerHeight,
      'Mod đang nạp: ' + safe(() => (window.tuTienMods || []).map((m) => m.id + '@' + m.version).join(', '), ''),
      'Kiếp: ' + (run ? 'năm ' + Math.floor(run.nam) + ' · cảnh giới ' + nv.canhGioi + '/' + nv.tieuCanhGioi + ' · độ khó ' + run.difficulty + ' · thế giới sống ' + ((run.contentEra ?? 0) >= 3) : 'chưa vào kiếp'),
      'Tự kiểm: ' + (parts || []).join(' · '), 'Cài đặt: ' + JSON.stringify(cfg),
      '--- Lỗi (' + ERR.length + ') ---', ...ERR.map((e) => e.t + ' [' + e.tab + '] ' + e.m + '\n    ' + e.st), '--- Thao tác gần đây ---', ...ACT, '--- Tin gần đây ---', ...FEED.slice(0, 15).map((f) => f.t)].join('\n');
  }

/*@HET bao_ve_mat*/
  // ───── Đăng ký ─────
/*@KHOI moi310 v1*/
  // ═════ 3.1.0 · game 0.3.2: bí cảnh, bền với cập nhật, tìm kiếm chung, sao lưu kiếp, không che game ═════
  const inTrip = () => !!safe(() => runNow()?.realmTrip, null);
  const taiVe = (name, data, type) => { try { const bl = data instanceof Blob ? data : new Blob([data], { type: type || 'text/plain;charset=utf-8' }); const u = URL.createObjectURL(bl);
    const l = document.createElement('a'); l.href = u; l.download = name; document.body.append(l); l.click(); l.remove(); setTimeout(() => URL.revokeObjectURL(u), 60000); return true; } catch (e) { note(e); return false; } };
  const ngayGio = () => { const d0 = new Date(); const p2 = (n) => String(n).padStart(2, '0'); return d0.getFullYear() + '-' + p2(d0.getMonth() + 1) + '-' + p2(d0.getDate()) + '-' + p2(d0.getHours()) + p2(d0.getMinutes()); };

  // ───── Sao lưu kiếp: cất bản save vào IndexedDB của trình duyệt (không đụng chỗ lưu của game), giữ 3 bản gần nhất ─────
  const SL_TEN = { tay: 'bấm tay', bi_canh: 'vừa vào bí cảnh', dot_pha: 'trước đột phá lớn' };
  const BK = { db: null };
  const bkDb = () => new Promise((ok, no) => { if (BK.db) return ok(BK.db); try { const rq = indexedDB.open('htt-sao-luu', 1);
    rq.onupgradeneeded = () => rq.result.createObjectStore('kiep', { keyPath: 't' }); rq.onsuccess = () => { BK.db = rq.result; ok(BK.db); }; rq.onerror = () => no(rq.error); } catch (e) { no(e); } });
  const bkAll = async () => { const db = await bkDb(); return new Promise((ok) => { const out = []; const tx = db.transaction('kiep'); const rq = tx.objectStore('kiep').openCursor();
    rq.onsuccess = (e) => { const c = e.target.result; if (c) { out.push(c.value); c.continue(); } else ok(out.sort((p, q) => q.t - p.t)); }; rq.onerror = () => ok(out); }); };
  async function saoLuu(why) {
    try { if (CFG.saoLuu !== true && why !== 'tay') return false;   // 4.3.3: tự sao lưu mặc định tắt
      const r = runNow(); if (!r || r.ketThuc) return false; const data = TT.game.exportSave(); if (!data) return false; const db = await bkDb();
      const rec = { t: Date.now(), why, nam: r.nam, ten: r.nhanVat.ten, kiep: r.kiep, cg: realmName(r.nhanVat.canhGioi, r.nhanVat.tieuCanhGioi), data };
      await new Promise((ok) => { const tx = db.transaction('kiep', 'readwrite'); tx.objectStore('kiep').put(rec); tx.oncomplete = ok; tx.onerror = ok; });
      const all = await bkAll(); const keep = Math.max(1, Number(CFG.saoLuuSo) || 3);
      if (all.length > keep) await new Promise((ok) => { const tx = db.transaction('kiep', 'readwrite'); for (const x of all.slice(keep)) tx.objectStore('kiep').delete(x.t); tx.oncomplete = ok; tx.onerror = ok; });
      act('sao lưu kiếp: ' + why); feed('💾 Đã sao lưu kiếp (' + (SL_TEN[why] || why) + ').'); return true; } catch (e) { note(e); return false; }
  }
  // tu vi đầy ở tầng cuối (sắp đột phá cảnh giới lớn): sao lưu một lần cho mỗi cảnh giới của kiếp
  const canDotPhaLon = (nv) => { const R0 = C('kernel/realms'); const need = safe(() => R0.tuViCan(nv.canhGioi, nv.tieuCanhGioi), null); return !!(need && nv.tuVi >= need && nv.tieuCanhGioi >= (R0.TIEU_MAX ?? 3)); };
  const kiemSaoLuuDotPha = () => { const r = runNow(); if (!r || r.ketThuc || r.tran || r.active) return; const nv = r.nhanVat; if (!canDotPhaLon(nv)) return;
    const k = seedKey() + '|' + nv.canhGioi; CFG.slDot = CFG.slDot || {}; if (CFG.slDot[k]) return; CFG.slDot[k] = 1; const ks = Object.keys(CFG.slDot); if (ks.length > 30) delete CFG.slDot[ks[0]]; saveCfg(); ranh(() => saoLuu('dot_pha'), 5000); };

  // ───── Xuất gói đối chiếu: game cập nhật mà chưa có vá thì bấm để gửi nhóm (báo cáo · code game · nội dung · save) ─────
  const surfaceNow = () => { const o = {}; for (const m of Object.keys(TT.core || {}).sort()) { try { o[m] = Object.keys(TT.core[m]).sort(); } catch (_) { /* bỏ qua */ } } return o; };
  const gameMethods = () => { const s = new Set(); let o = TT.game; while (o && o !== Object.prototype) { for (const n of Object.getOwnPropertyNames(o)) s.add(n); o = Object.getPrototypeOf(o); } return [...s].sort(); };
  function goiBaoCao() { const phan = {}; for (const k of Object.keys(NEEDS)) phan[k] = missing(k);
    return JSON.stringify({ mod: VER, game: safe(() => TT.gameVersion, '?'), api: safe(() => TT.apiVersion, '?'), luc: new Date().toISOString(), may: navigator.userAgent,
      phan, doLai: Object.fromEntries(Object.entries(FNMAP).filter(([, v]) => v).map(([k, v]) => [k, v.m])), thieu: Object.keys(FNMAP).filter((k) => !FNMAP[k]), tat: DISABLED,
      loi: ERR.slice(-30), cham: CHAM.slice(-20), viec: ACT.slice(-40), gameHam: gameMethods(), core: surfaceNow() }, null, 1); }
  async function taiFileGame(kind) {
    try { let url = null; let name = null;
      if (kind === 'js') { url = [...document.querySelectorAll('script[src]')].map((x) => x.src).find((u) => /\/assets\/index-[^/]+\.js/.test(u)); }
      else { const rs = performance.getEntriesByType('resource').map((x) => x.name); url = rs.find((u) => /\/content-[A-Za-z0-9_-]+\.json/.test(u) && !/content-(en|zh)-/.test(u)) || rs.find((u) => /\/v1\/content/.test(u));
        if (url && !/\.json/.test(url)) name = 'content-' + safe(() => TT.gameVersion, 'moi') + '.json'; }
      if (!url) { toast('Không thấy file ' + (kind === 'js' ? 'code' : 'nội dung') + ' game trên trang. Tải lại trang rồi thử lại.'); return; }
      name = name || url.split('/').pop().split('?')[0]; toast('⏳ Đang lấy ' + name + '…');
      const res = await fetch(url, { cache: 'force-cache' }); const bl = await res.blob();
      if (taiVe(name, bl)) toast('Đã tải ' + name + ' (' + num(Math.round(bl.size / 1024)) + ' KB) vào thư mục Tải về.'); act('tải ' + kind + ' game');
    } catch (e) { note(e); toast('Không tải được: ' + (e.message || e)); } }
  // game đổi bản: tự kiểm một lượt, báo một dòng (phần nào tạm khóa, đã tự dò lại bao nhiêu hàm)
  function kiemBanGame() { const v = safe(() => TT.gameVersion, null); if (!v) return; const cu = CFG.banGame; if (cu === v) return; CFG.banGame = v; saveCfg(); if (!cu) return;
    const off = Object.keys(NEEDS).filter((k) => missing(k).length); const g = G();
    const gm = ['huntTargets', 'targetedHunt', 'duKienTran', 'tocChienTran', 'encounterView', 'choose', 'travelTo', 'readCtx', 'exportSave', 'realmTripView'].filter((k) => typeof g[k] !== 'function');
    const nDoLai = Object.keys(FNMAP).filter((k) => FNMAP[k]).length; const hong = off.concat(gm);
    notify('mod', 'gv|' + v, 'Game lên bản ' + v + ' (trước: ' + cu + ')', (hong.length ? hong.length + ' phần tạm khóa: ' + hong.join(', ') + '. Phần khác vẫn chạy bình thường.' : 'Mod tự kiểm xong: mọi phần vẫn chạy.') + (nDoLai ? ' Đã tự dò lại ' + nDoLai + ' hàm game đổi chỗ.' : '') + (hong.length ? ' Rảnh thì Thêm → Cài đặt → 📦 Gói đối chiếu, gửi nhóm để vá.' : ''), { open: ['them', 'gt'], lv: hong.length ? 'do' : 'vang' });
    act('game đổi bản ' + cu + ' → ' + v + ', khóa ' + hong.length); }

  // ───── Bí cảnh (0.3.2): danh sách bí cảnh đã biết, Triều Khư, trợ lý khi đang ở trong ─────
  let BC_CACHE = { k: '', list: [] };
  function bcList(ctx) {
    const k = seedKey() + '|' + Math.floor(ctx.run.nam * 4) + '|' + ctx.run.daKhamPha.length + '|' + (CFG.heLo ? 1 : 0) + '|' + ctx.run.viTri; if (BC_CACHE.k === k) return BC_CACHE.list;
    const vp = fn('encounter/director', 'viewPlace'); const out = []; if (!vp) return out;
    const run = safe(() => structuredClone(ctx.run), null); if (!run) return out; const cx = { ...ctx, run };   // đọc trên bản sao: không đụng kiếp thật
    const RL = C('kernel/realms').CANH_GIOI || []; const idx = (t) => RL.findIndex((x) => norm(x.ten) === norm(t)); const cg = ctx.run.nhanVat.canhGioi | 0;
    const slots = CFG.heLo ? (ctx.world.slots || []).map((s) => s.id) : ctx.run.daKhamPha;
    for (const s of slots) { const inf = safe(() => ctx.world.info(s), null); if (!inf || !inf.diaDanh || inf.diaDanh.loai !== 'bi_canh') continue;
      run.viTri = s; run.oNoi = s; const v = safe(() => vp(cx), null); const rv = v && v.realm; if (!rv) continue;
      const [lo0, hi0] = String(rv.window || '').split(/\s*[–-]\s*/); const lo = idx(lo0); const hi = idx(hi0);
      out.push({ slot: s, ten: inf.ten, type: rv.type, window: rv.window, open: !!rv.open, years: Number(rv.years) || 0, entered: !!rv.entered, hop: lo >= 0 && hi >= 0 ? cg >= lo && cg <= hi : null, ty: travelY(ctx, s) }); }
    BC_CACHE = { k, list: out }; return out; }
  const tkList = (ctx) => (ctx.run.theGioi?.dangDien || []).filter((e) => e.wave && e.slot && (e.daBiet || CFG.heLo)).map((e) => ({ slot: e.slot, den: e.denNam, tide: e.wave.tide, ten: safe(() => ctx.content.realmTemplates?.get?.(e.wave.template)?.ten, null) || 'Triều Khư', ty: travelY(ctx, e.slot) }));
  const quanTamBtn = (key, ten, slot, kind, nam0, again) => { CFG.quanTam = CFG.quanTam || {}; const on = !!CFG.quanTam[key];
    return btn(on ? '⭐' : '☆ Quan tâm', () => { if (on) delete CFG.quanTam[key]; else CFG.quanTam[key] = { ten, slot, kind, nam: nam0 ?? null }; saveCfg(); act('quan tâm ' + key); cdChay('kiem', runChecks); if (again) again(); }, on ? 'nut-phu' : 'nut-nho'); };
  function bcSection(b, ctx, again) {
    const nam = ctx.run.nam; const tk = tkList(ctx).sort((p, q) => (p.ty ?? 1e9) - (q.ty ?? 1e9));
    if (tk.length) { b.append(nhomT('🌊 Đại bí cảnh đang mở'));
      for (const x of tk) b.append(card(x.ten + ' · ' + placeName(ctx, x.slot), 'Mức nước ' + (x.tide === 'sau' ? 'sâu (mở tới Lõi)' : 'nông') + ' · còn ' + yrs(x.den - nam) + ' nữa đóng (năm ' + Math.floor(x.den) + ')' + (x.ty !== null ? ' · ' + diMat(x.ty) : '') + (x.ty !== null && x.ty > x.den - nam ? '\n⚠ Xuất phát bây giờ thì không kịp.' : ''), 'lam', goBtn(ctx, x.slot))); }
    const L = bcList(ctx); if (!L.length && !tk.length) { b.append(el('div', S.sub, CFG.heLo ? 'Bản đồ này không có bí cảnh nào.' : 'Chưa khám phá bí cảnh nào. Bí cảnh là nơi có biểu tượng bí cảnh trên bản đồ; bật Hé lộ để xem cả nơi chưa tới.')); return; }
    const q = input('🔍 Tên bí cảnh hoặc loại (vạn dược, vương lăng…)', lsGet('timBc', '')); const loc = el('div'); const list = el('div', 'display:grid;gap:5px');
    const ve = () => { lsSet('timBc', q.value); list.replaceChildren(); const t = norm(q.value); const chiHop = CFG.bcHop !== false;
      const an = !t && chiHop ? L.filter((x) => x.hop === false).length : 0;   // 4.2: gõ chữ thì tìm cả ngoài cảnh giới
      if (t && khopTen('trieu khu dai bi canh', t) >= 3) list.append(tk.length ? card('🌊 Triều Khư đang mở: ' + tk.length + ' cửa', 'Xem ở phần "Đại bí cảnh đang mở" phía trên.', 'lam') : card('🌊 Triều Khư', 'Đại bí cảnh mở theo đợt triều, chưa có đợt nào bạn biết đang mở. Tin đợt triều tới hiện ở Nhật ký / Thế cục của game; mod tự báo khi mở và khi nước sắp dâng.', 'vang'));
      const kq = L.filter((x) => (!t || khopTen(x.ten + ' ' + x.type, t)) && (t || !chiHop || x.hop !== false))
        .sort((p, q2) => (q2.open && q2.hop !== false) - (p.open && p.hop !== false) || (p.open ? 0 : p.years) - (q2.open ? 0 : q2.years) || (p.ty ?? 1e9) - (q2.ty ?? 1e9));
      for (const x of kq.slice(0, 20)) { const khi = x.open ? 'đang mở, còn ' + yrs(x.years) + ' nữa đóng' : 'khai mở sau ' + yrs(x.years) + ' (năm ' + Math.floor(nam + x.years) + ')';
        const c = card(x.ten + ' · ' + x.type, 'Cảnh giới vào được: ' + x.window + (x.hop === false ? ' (chưa hợp cảnh giới của bạn)' : '') + '\n' + khi + (x.entered ? ' · kỳ này đã vào' : '') + (x.ty !== null ? ' · ' + diMat(x.ty) : ''), x.open && x.hop !== false && !x.entered ? 'xanh' : x.hop === false ? null : 'lam', goBtn(ctx, x.slot));
        if (x.open && x.hop !== false) safe(() => { const d = dongTruyenTong(ctx, x.slot, nam + x.years); if (d) c.append(d); });
        c.append(row(quanTamBtn('bc|' + x.slot, x.type + ' · ' + x.ten, x.slot, 'bc', x.open ? nam : nam + x.years, again))); list.append(c); }
      if (!kq.length && !list.children.length) list.append(el('div', S.sub, t ? 'Không có bí cảnh nào tên như vậy trong số nơi bạn đã khám phá' + (CFG.heLo ? '' : ' (bật Hé lộ để tìm cả nơi chưa tới)') + '.' : 'Không thấy bí cảnh nào.')); if (an) list.append(el('div', S.sub, an + ' bí cảnh đang ẩn vì chưa hợp cảnh giới (gõ tên để tìm, hoặc tắt lọc bên trên).')); if (kq.length > 20) list.append(el('div', S.sub, '… còn ' + (kq.length - 20) + ', gõ thêm để lọc.')); };
    loc.append(batTat('Chỉ bí cảnh hợp cảnh giới của tôi', () => CFG.bcHop !== false, (v) => { CFG.bcHop = v; }, 'Mỗi bí cảnh chỉ cho vào trong một khoảng cảnh giới (game ghi ở màn nơi chốn). Tắt để xem hết.', ve));
    q.addEventListener('input', () => { clearTimeout(q._t); q._t = setTimeout(ve, 200); }); b.append(q, loc, list); ve();

  }
  // Trợ lý trong bí cảnh: đọc realmTripView / realmBrief của game, mod KHÔNG tự đi (mỗi bước tốn ngày, sai một bước là mất đồ)
  function tripView(a, ctx, again) {
    const g = G(); const v = safe(() => g.realmTripView(), null); const br = safe(() => g.realmBrief(), null) || {}; const t = ctx.run.realmTrip || {};
    if (!v) { a.append(lock('Trợ lý bí cảnh', 'bản game này không cho đọc chuyến đi')); return; }
    const con = Math.max(0, (Number(v.limit) || 0) - (Number(v.day) || 0)); const zn = (id) => { const z = (v.zones || []).find((x) => x.id === id || x.name === id); return z ? (z.name && z.name !== '?' ? z.name : z.kindName + ' (chưa tới)') : id; };
    const trieu = typeof v.tideDay === 'number'; const conTrieu = trieu ? v.tideDay - v.day : null;
    const h = card('🌀 ' + (v.name || 'Bí cảnh') + (v.grand ? ' · đại bí cảnh' : ''), 'Ngày ' + v.day + ' / ' + v.limit + ' · còn ' + con + ' ngày · đã xong ' + (v.progress?.done ?? 0) + ' / ' + (v.progress?.total ?? '?') + ' khu' + (v.progress?.wins ? ' · thắng ' + v.progress.wins + ' trận' : '') + (v.injury && v.injury.level ? '\n🩸 ' + v.injury.name : ''), con <= 3 || (trieu && conTrieu <= 0) ? 'do' : con <= 8 ? 'vang' : 'xanh');
    a.append(h);
    for (const s of v.alerts || []) h.append(line('⚠ ' + (s.text || s), null, MUC.do));
    for (const s of v.status || []) h.append(line('● ' + (s.text || s)));
    if (trieu) h.append(line(conTrieu > 0 ? '🌊 Còn ' + conTrieu + ' ngày nữa nước bắt đầu dâng (ngày ' + v.tideDay + '). Dâng rồi thì lo lên bờ: hết hạn còn ở dưới phải lặn về, mất bớt đồ, hoặc kẹt lại 20 đến 60 năm. Cổ quy đưa tới một nơi đã thấy trong 1 ngày.' : '🌊 Nước đang dâng: lên bờ ngay. Hết hạn còn ở dưới thì mất bớt đồ hoặc kẹt lại 20 đến 60 năm.', null, conTrieu > 0 ? MUC.vang : MUC.do));
    else if (con <= 5) h.append(line('⚠ Còn ' + con + ' ngày: lo đường ra trước, kẻo bị đẩy ra hoặc kẹt.', null, MUC.do));
    for (const f of (v.forecast || []).slice(0, 4)) h.append(line('🔮 Ngày mai: ' + (f.text || '') + (f.zone ? ' (' + zn(f.zone) + ')' : ''), null, MUC.vang));
    // luật riêng của nơi này
    a.append(section('bc_luat', '📜 Luật của ' + (v.name || 'bí cảnh'), (b) => { if (br.story) b.append(el('div', S.sub + ';font-style:italic', br.story));
      for (const r of br.rules || []) b.append(el('div', S.txt, '· ' + r)); if (br.rule && br.rule.text) b.append(el('div', S.txt, '· ' + (br.rule.name ? br.rule.name + ': ' : '') + br.rule.text));
      b.append(el('div', S.txt, '· Mỗi chuyến bí cảnh chỉ một lần cơ duyên phá bình cảnh có tác dụng.'));
      if ((br.special || []).length) b.append(el('div', S.txt, '· Đồ riêng của nơi này: ' + br.special.map((id) => itemName(ctx, id)).join(', '))); }, true));
    const ex = br.exit || {}; const cua = (v.zones || []).filter((z) => z.kind === 'cua'); const gate = t.ext && t.ext.gate;
    a.append(section('bc_ra', '🚪 Cách ra: ' + (ex.name || t.exit || '?'), (b) => { if (ex.text) b.append(el('div', S.txt, ex.text));
      if (gate) b.append(line('● Điểm hẹn mở cửa: ' + zn(gate) + ((v.zones || []).find((z) => z.id === gate)?.seen === 'hidden' ? ' · chưa tìm thấy trên bản đồ' : ''), null, MUC.lam));
      else if (cua.length) b.append(line('● Cửa ra đã biết: ' + cua.filter((z) => z.seen !== 'hidden').map((z) => zn(z.id)).join(', '), null, MUC.lam));
      for (const ac of v.actions || []) if (ac.action === 'exit') b.append(line((ac.disabled ? '✕ ' : '✓ ') + ac.label + (ac.disabled ? ': ' + ac.disabled : ''), null, ac.disabled ? 'var(--muc-nhat)' : MUC.xanh)); }, true));
    // đại cơ duyên: ưu tiên bản xem của game (realmTripView.opportunity), không có thì đọc state
    const op = br.opportunity; const ov = v.opportunity; const ot = t.opportunity || {};
    if (op) a.append(section('bc_cd', '💎 Đại cơ duyên: ' + op.name, (b) => { for (const s of op.steps || []) b.append(el('div', S.txt, '· ' + s));
      if (ov) { const ST = { hidden: 'chưa ai lấy', held: 'có người đang cầm', out: 'đã bị mang ra ngoài', mine: 'đạo hữu đang cầm' };
        b.append(line('Trạng thái: ' + (ST[ov.state] || ov.state) + (ov.holder ? ' · ' + ov.holder.name + ' ở ' + zn(ov.holder.zone) : ''), null, ov.state === 'mine' ? MUC.xanh : ov.state === 'held' ? MUC.do : null));
        b.append(line('Ấn: có ' + (ov.have ?? 0) + ' / cần ' + (ov.need ?? '?') + ' · ' + (ov.seals || []).map((s) => s.name + (s.mine ? ' ✓' : s.holderName ? ' (' + s.holderName + ' giữ)' : s.zone ? ' (' + zn(s.zone) + ')' : '')).join(', '), null, MUC.vang));
        const cand = (ov.candidates || []).filter((c0) => !c0.ruledOut); if (cand.length) b.append(el('div', S.sub, 'Nơi khả nghi còn lại: ' + cand.map((c0) => zn(c0.zone) + (c0.real ? ' ✓ thật' : '')).join(', ')));
        const unread = (ov.clues || []).filter((c0) => !c0.read && !c0.broken); if (unread.length) b.append(el('div', S.sub, 'Bia manh mối chưa đọc: ' + unread.map((c0) => c0.name + ' (' + zn(c0.zone) + ')').join(', '))); }
      else if ((ot.seals || []).length) b.append(line('Ấn cần: ' + (ot.need ?? '?') + ' · ấn đài: ' + ot.seals.map((x) => x.name + ' (' + zn(x.zone) + ')').join(', '), null, MUC.vang));
      b.append(el('div', S.sub, 'Mang được ra ngoài là giữ, chết thì mất. Không giành được thì mỗi ấn còn giữ khi ra đổi thành 2 năm tu luyện, nên ấn vẫn đáng nhận.')); }, true));
    if (v.goal) a.append(section('bc_goal', '🎯 ' + v.goal.name, (b) => { for (const pc of v.goal.pieces || []) b.append(line((pc.has ? '✓ ' : '· ') + pc.name + (pc.place ? ' · ở ' + pc.place : '') + (pc.absent ? ' (chuyến này không có)' : ''), null, pc.has ? MUC.xanh : null));
      if (v.goal.target) b.append(el('div', S.txt, 'Đích: ' + v.goal.target + (v.goal.missing ? ' · thiếu ' + v.goal.missing + ' mảnh thì bị áp chế thêm ' + v.goal.penalty + ' bậc (mất ' + v.goal.penaltyPct + '% sức)' : ' · đủ mảnh'))); }, true));
    // tu sĩ khác
    const ppl = v.people || [];
    a.append(section('bc_nguoi', '⚔ Tu sĩ khác trong bí cảnh (' + ppl.length + ')', (b) => { if (!ppl.length) b.append(el('div', S.sub, 'Chưa gặp ai.'));
      const TN = { tham: 'tham', khon: 'khôn', can: 'cẩn trọng' }; const OD = { de: 'dễ thắng', ngang: 'ngang sức', kho: 'khó thắng' };
      for (const pp of ppl.slice(0, 15)) b.append(line((pp.ally ? '🤝 ' : pp.attitude === 'hostile' ? '😠 ' : '· ') + pp.name + ' · ' + zn(pp.zone) + (pp.stale ? ' (thấy lần cuối)' : '') + (pp.holding ? ' · 💎 ĐANG CẦM BẢO VẬT' : '') + (pp.seals ? ' · ' + pp.seals + ' ấn' : '') + (pp.temper ? ' · tính ' + (TN[pp.temper] || pp.temper) : '') + (pp.odds ? ' · ' + (OD[pp.odds] || pp.odds) : '') + (pp.intent && pp.intent.text ? ' · ↳ ngày mai: ' + pp.intent.text : ''), null, pp.holding ? MUC.do : pp.attitude === 'hostile' ? MUC.vang : null));
      for (const x of v.aims || []) b.append(el('div', S.sub, '🎯 ' + (x.text || x)));
      b.append(el('div', S.sub, 'Ý định ngày mai chỉ thấy với người trong tầm thần thức (theo game). Gặp thì kết minh, đánh hoặc tránh mặt ở bảng khu của game.')); }, ppl.some((pp) => pp.holding || pp.attitude === 'hostile')));
    a.append(section('bc_tui', '🎒 Túi gom · ' + (v.bag?.text || 'trống'), (b) => {
      const its = v.bag?.items || []; if (!its.length) b.append(el('div', S.sub, 'Chưa nhặt được gì.'));
      for (const x of its.slice(0, 30)) b.append(el('div', S.txt, '· ' + (x.name || x.ten || itemName(ctx, x.id)) + (x.n || x.qty || x.so ? ' ×' + (x.n || x.qty || x.so) : '')));
      b.append(el('div', S.sub, 'Đồ trong túi gom chỉ vào túi đồ khi ra khỏi bí cảnh. Bị đẩy ra hoặc phá vách thì có thể rơi mất.'));
      if ((v.allies || []).length) b.append(el('div', S.txt, '🤝 Đồng hành: ' + v.allies.map((x) => x.name || x.ten || x).join(', '))); }, false));
    if (br.trait) a.append(section('bc_dt', '✳ Đặc điểm: ' + br.trait.name, (b) => { b.append(el('div', S.txt, br.trait.text || '')); }, false));
    a.append(section('bc_nk', '📜 Nhật ký chuyến đi', (b) => { for (const j of (v.journal || []).slice(0, 12)) b.append(el('div', S.txt, 'Ngày ' + j.day + ': ' + j.text)); }, false));
    a.append(giaiThich('Mod chỉ đọc và nhắc. Đi lại trong bí cảnh đạo hữu tự bấm trên bản đồ: mỗi bước tốn ngày, sai một bước là mất đồ. Tự săn tạm nghỉ trong bí cảnh, ra là chạy lại.'));
  }

  // ───── Tìm chỗ linh khí: đọc spiritQi của game cho từng nơi trong tầm cảm (Hé lộ: cả bản đồ) ─────
  const LK_TEN = ['rất loãng', 'loãng', 'vừa', 'dồi dào'];
  function lkList(ctx) { const sq = fn('world/spirit_qi', 'spiritQi'); const tier = fn('world/spirit_qi', 'qiTierOf'); const bac = fn('index', 'bacNguoiChoi'); const rad = fn('world/spirit_qi', 'qiSenseRadius');
    if (!sq) return null; const nv = ctx.run.nhanVat; const me = safe(() => ctx.world.info(ctx.run.viTri).slot, null); const R = CFG.heLo ? Infinity : (safe(() => rad(nv, ctx.content), 0) || 0);
    const NUM = safe(() => C('balance/cultivation').LINH_KHI_NUMBERS, null) || [{ heSo: 0.7 }, { heSo: 0.85 }, { heSo: 1 }, { heSo: 1.25 }]; const b0 = safe(() => bac(nv), null);
    const out = []; for (const sl of ctx.world.slots || []) { if (!me) break; const d = Math.hypot(sl.x - me.x, sl.y - me.y); if (d > R) continue;
      const q = safe(() => sq(ctx, sl.id), null); if (q === null) continue; const ti = b0 !== null && tier ? safe(() => tier(q - b0), null) : null;
      out.push({ slot: sl.id, q, ti, heSo: ti !== null ? NUM[ti]?.heSo : null, src: safe(() => fn('world/spirit_qi', 'spiritQiSource')(ctx, sl.id), null), d }); }
    return { R, list: out.sort((p, q) => q.q - p.q || p.d - q.d) }; }
  function lkSection(b, ctx, again) { const res = lkList(ctx); if (!res) { b.append(lock('Tìm chỗ linh khí', 'bản game này thiếu hàm linh khí')); return; }
    if (!CFG.heLo && !(res.R > 0)) { b.append(el('div', S.sub, 'Phàm nhân chưa cảm được linh khí. Lên Luyện Khí là thấy.')); return; }
    const here = res.list.find((x) => x.slot === ctx.run.viTri);
    if (here) b.append(el('div', S.txt, 'Chỗ đang đứng: linh khí ' + num(here.q, 1) + (here.ti !== null ? ' · ' + LK_TEN[here.ti] + ' (tu luyện ×' + here.heSo + ')' : '')));
    for (const x of res.list.filter((y) => y.slot !== ctx.run.viTri).slice(0, 12)) { const ty = travelY(ctx, x.slot); const lv = safe(() => regionLevel(ctx, x.slot), null);
      const c = card(placeName(ctx, x.slot), 'Linh khí ' + num(x.q, 1) + (x.ti !== null ? ' · ' + LK_TEN[x.ti] + ' · tu luyện ×' + x.heSo : '') + (x.src ? ' · ' + x.src : '') + (ty !== null ? '\n' + diMat(ty) : '') + (lv && mucTen(lv) ? ' · vùng ' + mucTen(lv) : ''), x.ti === 3 ? 'xanh' : x.ti === 2 ? 'lam' : null, goBtn(ctx, x.slot));
      c.append(row(quanTamBtn('lk|' + x.slot, 'Linh khí ' + placeName(ctx, x.slot), x.slot, 'lk', null, again))); b.append(c); }
    b.append(el('div', S.sub, 'Số linh khí và bậc (×tu luyện khi bế quan) lấy từ đúng hàm của game, so với cảnh giới hiện tại. ' + (CFG.heLo ? 'Hé lộ: xét cả bản đồ.' : 'Chỉ xét nơi trong tầm cảm linh khí (thần thức càng cao càng xa).') + ' Nơi có chủ, cấm địa thì vẫn phải tự xem có ở được không.')); }

  // ───── Tìm đồ trong tiệm: chỉ mục kệ hàng thật (buildShopIndex) + gợi ý món hợp linh căn, cảnh giới ─────
  const LOAI_TIEM = [['', 'Tất cả'], ['hop', '✦ Hợp tôi'], ['cong_phap', 'Công pháp'], ['phap_khi', 'Pháp khí'], ['dan_duoc', 'Đan dược'], ['linh_duoc', 'Linh dược'], ['phu_luc', 'Phù'], ['don_phuong', 'Đan phương'], ['nguyen_lieu', 'Nguyên liệu'], ['khac', 'Khác']];
  const hopToi = (ctx, it) => { const nv = ctx.run.nhanVat; const he = nv.linhCan?.he || []; const cg = nv.canhGioi | 0;
    if (!['cong_phap', 'phap_khi'].includes(it.loai)) return false; const c0 = Number(it.canh_gioi ?? -9); if (c0 < cg - 1 || c0 > cg) return false;
    return !(it.he || []).length || (it.he || []).some((h) => he.includes(h)); };
  const whereBuyNode = (ctx, id, max) => { const w = whereBuy(ctx, id, max || 3); if (!w.length) return null; const box = el('div', 'display:grid;gap:3px');
    for (const x of w) box.append(line('🏪 ' + x.ten + (x.rong ? ' (lưu động, có thể đã đi)' : '') + ' · ' + placeName(ctx, x.slot) + (x.y !== null ? ' (' + (x.y === 0 ? 'tại đây' : yrs(x.y)) + ')' : ''), x.y === 0 ? null : goBtn(ctx, x.slot), MUC.xanh));
    box.setAttribute('data-tip', 'Kệ hàng hiện tại của các tiệm ở nơi bạn đã khám phá, đọc bằng đúng hàm của game. Gần nhất lên đầu. Tiệm làm mới kệ theo kỳ.'); return box; };
  function tiemSection(b, ctx, again) {
    if (!SHOP.idx || SHOP.key !== seedKey() + '|' + Math.floor(ctx.run.nam)) { buildShopIndex(ctx, again); if (!SHOP.idx) { b.append(el('div', S.sub, '⏳ Đang dò kệ các tiệm đã khám phá… ' + SHOP.done + '/' + SHOP.total)); return; } }
    const q = input('🔍 Tên món (vd: trúc cơ đan, kiếm)', lsGet('timTiem', '')); const list = el('div', 'display:grid;gap:5px'); let loai = lsGet('timTiemL', '');
    const chips = el('div'); const veChip = () => { chips.replaceChildren(chonNut(LOAI_TIEM, (v) => v === loai, (v) => { loai = v; lsSet('timTiemL', v); veChip(); ve(); })); };
    const ve = () => { lsSet('timTiem', q.value); list.replaceChildren(); const t = norm(q.value); const tui = ctx.run.nhanVat.tuiDo || {}; const kq = [];
      for (const [id, l] of SHOP.idx) { const it = ctx.content.items.get(id); if (!it) continue;
        if (loai === 'hop' ? !hopToi(ctx, it) : loai === 'khac' ? LOAI_TIEM.some((x) => x[0] === it.loai) : loai && it.loai !== loai) continue;
        if (t && !khopTen(it.ten, t)) continue; const y = Math.min(...l.map((x) => travelY(ctx, x.slot) ?? 1e9)); kq.push({ it, y }); }
      kq.sort((p, q2) => (loai === 'hop' ? (q2.it.pham_cap ?? 0) - (p.it.pham_cap ?? 0) || (q2.it.bi_dong?.toc_do ?? 0) - (p.it.bi_dong?.toc_do ?? 0) : 0) || p.y - q2.y || p.it.ten.localeCompare(q2.it.ten, 'vi'));
      for (const { it } of kq.slice(0, 15)) { const co = Math.floor(tui[it.id] || 0);
        const c = card(it.ten + ' · ' + (PHAM[it.pham_cap ?? 0] || '') + ' phẩm', 'Giá gốc ~' + num(it.gia || 0) + ' linh thạch (tiệm thêm bớt theo nơi)' + (it.canh_gioi !== undefined ? ' · ' + realmName(it.canh_gioi, 0).replace(/ Sơ kỳ$/, '') : '') + ((it.he || []).length ? ' · hệ ' + it.he.map((h) => HE_TEN[h] || h).join(', ') : '') + (co ? ' · đang có ' + co : ''), loai === 'hop' ? 'xanh' : null);
        const w = whereBuyNode(ctx, it.id, 3); if (w) c.append(w); list.append(c); }
      if (!kq.length) list.append(el('div', S.sub, loai === 'hop' ? 'Chưa thấy công pháp, pháp khí hợp linh căn và cảnh giới đang bán ở các tiệm đã khám phá. Đi thêm thành lớn, phường thị rồi xem lại.' : 'Các tiệm đã khám phá chưa bán món nào khớp.'));
      if (kq.length > 15) list.append(el('div', S.sub, '… còn ' + (kq.length - 15) + ' món, gõ thêm để lọc.')); };
    q.addEventListener('input', () => { clearTimeout(q._t); q._t = setTimeout(ve, 250); }); veChip(); b.append(q, chips, list); ve();
    b.append(el('div', S.sub, '✦ Hợp tôi: công pháp, pháp khí cùng hệ linh căn, cảnh giới bằng hoặc thấp hơn 1 bậc, phẩm cao lên đầu. Chỉ mục ' + SHOP.idx.size + ' món ở ' + ctx.run.daKhamPha.length + ' nơi đã khám phá.')); }

  // ───── Không che game (điện thoại): game mở sự kiện, trận, bí cảnh thì mod tự thu về nút mèo; xong thì mở lại ─────
  const CHE = { an: false };
  // chỉ thu nhỏ đúng lúc game vừa mở (đạo hữu tự mở mod giữa chừng thì để yên); máy tính (khung neo trái) không cần
  const kiemCheGame = () => { if (CFG.thuNho === false || CFG.boCuc === 'trai') { CHE.busy = false; return; } const r = runNow(); const ban = !!(r && (r.active || r.tran || r.bienCo || r.realmTrip)) && !AUTO.on;
    if (ban && !CHE.busy && WIN.el) { CHE.an = true; WIN.close(); act('thu nhỏ: game đang mở sự kiện'); }
    else if (!ban && CHE.busy && CHE.an) { CHE.an = false; if (!WIN.el) WIN.open(null); }
    CHE.busy = ban; };

  // ───── Hành tẩu: việc tại chỗ ngoài săn yêu, chọn đúng lựa chọn an toàn đã định sẵn ─────
  // [id sự kiện, khóa cài đặt, các lựa chọn ưu tiên (chỉ số gốc), tên]
  const HT_VIEC = [['ev.hd_hai_thuoc_dai', 'hai', [0], 'Hái thuốc dại'], ['ev.hd_hai_duoc_vien', 'hai', [0], 'Hái dược viên'], ['ev.hd_thu_linh_dien', 'hai', [0], 'Thu linh điền'],
    ['ev.hd_dao_quang_mach', 'dao', [0], 'Đào quặng mạch'], ['ev.km_dao_khoang', 'dao', [0], 'Đào khoáng'],
    ['ev.vt_ht_than_thuc', 'thanThuc', [1], 'Thần thức quét vùng: tìm linh dược'], ['ev.vt_ht_than_thuc', 'amKhi', [0], 'Thần thức quét vùng: lần theo âm khí']];
  const htBat = (k) => !!(CFG.san.ht || {})[k];
  const htViecHere = (ctx) => { const vp = fn('encounter/director', 'viewPlace'); if (!vp) return []; const run = safe(() => structuredClone(ctx.run), null); if (!run) return [];
    run.oNoi = run.viTri; const v = safe(() => vp({ ...ctx, run }), null); return ((v && v.hoatDong) || []).filter((h) => !h.lockedReason); };

  // ───── 3.2.0 · Phần thưởng lớn của lựa chọn sự kiện (chỉ "món lớn"): đọc đúng hiệu ứng trong dữ liệu sự kiện của game ─────
  // tâm ma giảm / tăng mạnh, thọ, khí vận, phá bình cảnh, tu luyện lâu, ngộ công pháp, ý cảnh, đồ từ Thiên phẩm trở lên
  const BIG_CACHE = new Map();
  // 4.3: chế độ tân thủ cho 💎 — tự bật khi cảnh giới ≤ Trúc Cơ (mỗi kiếp mới tự bật lại), hiện mọi phần thưởng có thật trong dữ liệu game
  let BIG_TT = false;
  const tanThuOn = () => { const m = CFG.tanThu || 'tu_dong'; if (m === 'bat') return true; if (m === 'tat') return false; return (safe(() => TT.state().run?.nhanVat?.canhGioi, 9) ?? 9) <= 2; };
  // 4.3.1: phân loại 1 lựa chọn theo dữ liệu game — 💎 cực ngon · 🎁 lợi · ⚔️ phải đánh · ⚠️ hại · ○ không gì · ⚪ chưa đủ điều kiện
  const LC_CS = { than_thuc: 'thần thức', ngo_tinh: 'ngộ tính', dao_tam: 'đạo tâm', can_cot: 'căn cốt', the_chat: 'thể chất', khi_van: 'khí vận', than_phap: 'thân pháp', luc: 'lực' };
  const LC_MAU = { kc: ['#fff3c4', '#c9971a', '#a07a10'], loi: ['#dcefdc', '#2f7a3a', '#2f7a3a'], danh: ['#fde3c8', '#c46a16', '#c46a16'], danhManh: ['#f6dcd6', '#b8322a', '#b8322a'], hai: ['#f6dcd6', '#b8322a', '#b8322a'], trong: ['#eeeae2', '#9a8f80', '#7d7262'], khoa: ['#f3f1ec', '#c9c2b6', '#9a9184'] };
  function phanLoaiLC(ct, o, vars, cg, avail) {
    const R = { loi: [], loiT: [], hai: [], danh: [], big: false, dk: false, nam: 0 };   // 4.4.4: loiT = thưởng nếu thắng · nam = tu vi quy ra năm
    const tdo = safe(() => fn('character/character', 'tocDoTuLuyen')(TT.state().run.nhanVat, ct), 0) || 0;   // điểm tu vi = tu_vi × 10 × tốc độ tu luyện (code game)
    const tvTxt = (nam) => (tdo > 0 ? '+' + num(Math.round(nam * 5 * tdo)) + ' tu vi' : 'tu vi ≈ ' + Math.round(nam * 10) / 10 + ' năm');
    if (avail === false) return { tier: 'khoa', ic: '⚪', dong: [['khoa', 'chưa đủ điều kiện để chọn']] };
    const num = (v) => (typeof v === 'number' ? v : typeof v === 'object' && v ? Number(v.so ?? v.gia_tri ?? v.muc ?? NaN) : Number(v));
    const giai = (x) => (typeof x === 'string' ? x.replace(/^\{(\w+)\}$/, (m, k) => (typeof vars?.[k] === 'string' ? vars[k] : m)) : x);
    const gon = CFG.heLoMuc !== 'du'; /* 4.4.3: Gọn = bỏ thưởng có điều kiện / ngẫu nhiên */
    const di = (L, bai, dk0) => { for (const e of L || []) { if (!e || typeof e !== 'object') continue; const thang = e.if === 'won' || (e.if && typeof e.if === 'object' && e.if.node_flag === 'won' && Object.keys(e.if).length === 1); if (e.if && !thang) R.dk = true; const inT = thang || dk0 === 'T'; const dk = dk0 === true || (!!e.if && !thang); const bo = gon && dk && !bai; const big0 = R.big;
      const L2 = bai ? R.hai : bo ? [] : inT ? R.loiT : R.loi; const H = R.hai;
      if ('combat' in e && !bai) { const en = safe(() => ct.enemies.get(giai(e.combat)), null); R.danh.push(en ? { ten: en.ten, cg: en.canh_gioi || 0 } : { ten: 'đối thủ', cg: null }); }
      if ('injury' in e) H.push('bị thương' + (bai ? ' nếu bại' : ''));
      if ('remove_item' in e) H.push('mất ' + (safe(() => ct.items.get(giai(typeof e.remove_item === 'string' ? e.remove_item : e.remove_item?.id))?.ten, null) || 'đồ') + (bai ? ' nếu bại' : ''));
      if ('linh_thach' in e) { const x = num(e.linh_thach); if (x < 0) H.push('−' + num(-x) + ' linh thạch'); else if (x > 0 && !bai) L2.push('+' + num(x) + ' linh thạch'); }
      for (const k of ['add_item', 'roi_quy']) if (k in e && !bai) { const id = giai(typeof e[k] === 'string' ? e[k] : e[k]?.id); const it = typeof id === 'string' && !id.includes('{') ? safe(() => ct.items.get(id), null) : null;
        if (it) { L2.push('⟦' + (it.pham_cap || 0) + '|' + (it.theo_kiep || it.noi_tai?.mang_qua_kiep ? 1 : 0) + '⟧' + it.ten); if ((it.pham_cap || 0) >= 5) R.big = true; } else if (!gon) L2.push('đồ ngẫu nhiên'); }
      if ('stat' in e && e.stat && typeof e.stat === 'object') for (const [k, v] of Object.entries(e.stat)) { const x = num(v); if (x > 0 && !bai) L2.push('+' + x + ' ' + (LC_CS[k] || k)); else if (x < 0) H.push('−' + Math.abs(x) + ' ' + (LC_CS[k] || k)); }
      if (typeof e.tu_vi === 'number' && e.tu_vi > 0 && !bai) { const y = e.tu_vi * 2; if (L2 !== R.hai && L2.length !== undefined) { L2.push(tvTxt(y)); if (!bo) R.nam += y; } if (y >= 2) R.big = true; }
      if ('tu_luyen' in e && !bai) { const t = typeof e.tu_luyen === 'object' && e.tu_luyen ? e.tu_luyen : { nam: e.tu_luyen }; const x = (Number(t.nam) || 0) * (Number(t.he_so) || 1); if (x > 0) { L2.push(tvTxt(x)); if (!bo) R.nam += x; if (x >= 2) R.big = true; } }
      if ('tam_ma' in e) { const x = num(e.tam_ma); if (x < 0 && !bai) { L2.push('−' + Math.abs(x) + ' tâm ma'); if (x <= -3) R.big = true; } else if (x > 0) H.push('+' + x + ' tâm ma'); }
      if ('tho_nguyen' in e) { const x = num(e.tho_nguyen); if (x > 0 && !bai) { L2.push('+' + x + ' năm thọ'); R.big = true; } else if (x < 0) H.push('−' + Math.abs(x) + ' năm thọ'); }
      if ('burn_lifespan' in e) H.push('đốt ' + num(e.burn_lifespan) + ' năm thọ');
      if ('khi_van' in e) { const x = num(e.khi_van); if (x > 0 && !bai) { L2.push('+' + x + ' khí vận'); R.big = true; } else if (x < 0) H.push('−' + Math.abs(x) + ' khí vận'); }
      if ('co_duyen_binh_canh' in e && !bai) { L2.push('phá bình cảnh'); R.big = true; }
      if ('tieu_canh_gioi' in e && num(e.tieu_canh_gioi) > 0 && !bai) { L2.push('+' + num(e.tieu_canh_gioi) + ' tiểu cảnh giới'); R.big = true; }
      if ('linh_ngo' in e && !bai) { L2.push('ngộ ' + (safe(() => ct.items.get(e.linh_ngo)?.ten, null) || 'công pháp')); R.big = true; }
      if ('dao_tam' in e) { const x = num(e.dao_tam); if (x > 0 && !bai) { L2.push('+' + x + ' đạo tâm'); if (x >= 3) R.big = true; } else if (x < 0) H.push('−' + Math.abs(x) + ' đạo tâm'); }
      for (const [k, ten] of [['danh_vong', 'danh vọng'], ['cong_hien', 'cống hiến'], ['kinh_nghiem_nghe', 'kinh nghiệm kỹ nghệ']]) if (k in e && !bai) { const x = num(Array.isArray(e[k]) ? e[k][1] : e[k]); if (x > 0) L2.push('+' + x + ' ' + ten); }
      if ('nghiep' in e) { const x = num(e.nghiep); if (x > 0) H.push('+' + x + ' nghiệp'); }
      if (('start_chain' in e || 'advance_chain' in e) && !bai) L2.push('🔗 chuỗi sự kiện');
      if (bo) R.big = big0;
      for (const k of ['success', 'partial', 'effects', 'then', 'else']) if (Array.isArray(e[k])) di(e[k], bai, dk ? true : inT ? 'T' : false);
      if (Array.isArray(e.failure)) di(e.failure, true, dk ? true : false); } };
    di(o && o.effects); di(o && o.success); di(o && o.partial); di(o && o.failure, true);
    const uniq = (L) => [...new Set(L)].slice(0, 4);
    const loi = uniq(R.loi); const loiT = uniq(R.loiT); const hai = uniq(R.hai); const danh = R.danh[0] || null; const manh = danh && danh.cg !== null && danh.cg > cg;
    const tier = R.big ? 'kc' : (loi.length || loiT.length) ? 'loi' : danh ? (manh ? 'danhManh' : 'danh') : hai.length ? 'hai' : 'trong';
    const ic = (tier === 'kc' ? '💎' : tier === 'loi' ? '🎁' : tier.startsWith('danh') ? '⚔️' : tier === 'hai' ? '⚠️' : '○') + (danh && !tier.startsWith('danh') ? '⚔️' : '') + (hai.length && (tier === 'kc' || tier === 'loi') ? '⚠️' : '');
    const dong = [];
    if (loi.length) dong.push([R.big ? 'kc' : 'loi', (R.big ? '💎 ' : '🎁 ') + loi.join(' · ')]);
    if (loiT.length) dong.push([R.big && !loi.length ? 'kc' : 'loi', (R.big && !loi.length ? '💎 ' : '🎁 ') + loiT.join(' · ') + ' nếu thắng', 'T']);
    if (danh) dong.push([manh ? 'danhManh' : 'danh', '⚔️ đánh ' + danh.ten + (danh.cg !== null ? ' (' + (realmName(danh.cg, 0) || '').replace(/ Sơ kỳ$/, '') + ')' : '') + (manh ? ' · mạnh hơn bạn' : ' · vừa sức')]);
    if (hai.length) dong.push(['hai', '⚠️ ' + hai.join(' · ')]);
    if (!dong.length) dong.push(['trong', '○ không được gì đáng kể']);
    if (R.dk && !gon) dong.push(['trong', '· tùy điều kiện']);
    return { tier, ic, dong, manh: !!manh, danh: !!danh, nam: R.nam };
  }
  // 4.4.4: dựng chữ hé lộ — tên món tô đúng màu phẩm của game (--pham-N), 輪 = Bất diệt (mang qua kiếp); maxMon: dòng ngắn chỉ ghi 2 món + "+n"
  const RUI_TEN = { an_toan: 'dễ thắng', ngang_suc: 'thắng được, mang thương', hiem: 'khó thắng', tu_dia: 'tử địa', unknown: 'chưa dò được sức địch' };
  const segHL = (txt, mau, maxMon, f) => { f = f || document.createDocumentFragment(); let mon = 0, du = 0, suf = ''; const out = [];
    for (const x of String(txt).split(' · ')) { const m = x.match(/^(.*?)⟦(\d+)\|(\d)⟧(.*)$/);
      if (!m) { out.push([x, mau]); continue; } let ten = m[4]; if (/ nếu thắng$/.test(ten)) { ten = ten.replace(/ nếu thắng$/, ''); suf = ' nếu thắng'; }
      if (maxMon && ++mon > maxMon) { du++; continue; } const ph = +m[2]; out.push([m[1] + (m[3] === '1' ? '輪 ' : '') + ten, ph >= 2 ? 'var(--pham-' + Math.min(8, ph) + ',' + mau + ')' : mau, ph >= 5]); }
    if (du) out.push(['+' + du, mau]); if (suf) out[out.length - 1][0] += suf;
    out.forEach((o, i) => { if (i) f.append(el('span', 'color:#9a8f80', ' · ')); f.append(el('span', 'color:' + o[1] + (o[2] ? ';font-weight:700' : ''), o[0])); }); return f; };
  const nodeLC = (pl, p, rui) => { const box = el('div', 'display:grid;gap:2px'); for (const [t, x] of pl.dong) { const d = el('div', 'font-weight:600;color:' + LC_MAU[t][2]); segHL(x, LC_MAU[t][2], 0, d); box.append(d); }
    if (pl.nam > 0) box.append(el('div', S.sub, '⏳ tu vi ≈ ' + Math.round(pl.nam * 10) / 10 + ' năm tu luyện'));
    if (rui && RUI_TEN[rui]) box.append(el('div', 'font-weight:600;color:' + (rui === 'hiem' || rui === 'tu_dia' ? '#b8322a' : rui === 'an_toan' ? '#2f7a3a' : '#c46a16'), '⚔️ Game chấm: ' + RUI_TEN[rui]));
    if (p) box.append(el('div', 'font-weight:600' + (p.bai >= 0.3 ? ';color:#b8322a' : ''), '✅ ' + Math.round(p.ok * 100) + '% · ◐ ' + Math.round(p.mot * 100) + '% · ❌ ' + Math.round(p.bai * 100) + '%')); return box; };
  const bigOfChoiceTT = (ct, c) => { BIG_TT = tanThuOn(); try { return bigOfChoice(ct, c); } finally { BIG_TT = false; } };
  const bigOfEffects = (ct, list, out) => { for (const e of list || []) { if (!e || typeof e !== 'object') continue;
      const n = (v) => (typeof v === 'number' ? v : typeof v === 'object' && v ? Number(v.so ?? v.gia_tri ?? v.muc ?? NaN) : NaN);
      if ('tam_ma' in e) { const x = n(e.tam_ma); if (x <= (BIG_TT ? -1 : -3)) out.add('−' + Math.abs(x) + ' tâm ma'); else if (x >= 5) out.add('⚠ +' + x + ' tâm ma'); }
      if ('tho_nguyen' in e) { const x = n(e.tho_nguyen); if (x > 0) out.add('+' + x + ' năm thọ'); else if (x <= -10) out.add('⚠ −' + Math.abs(x) + ' năm thọ'); }
      if ('burn_lifespan' in e) out.add('⚠ đốt ' + n(e.burn_lifespan) + ' năm thọ');
      if ('khi_van' in e) { const x = n(e.khi_van); if (x >= 1) out.add('+' + x + ' khí vận'); else if (x <= -1) out.add('⚠ −' + Math.abs(x) + ' khí vận'); }
      if ('co_duyen_binh_canh' in e) out.add('phá bình cảnh (khi đang chạm)');
      if ('tu_luyen' in e) { const t = typeof e.tu_luyen === 'object' && e.tu_luyen ? e.tu_luyen : { nam: e.tu_luyen }; const x = (Number(t.nam) || 0) * (Number(t.he_so) || 1); if (x >= (BIG_TT ? 0.2 : 1)) out.add('tu luyện ~' + Math.round(x * 10) / 10 + ' năm'); }
      if (typeof e.tu_vi === 'number' && e.tu_vi * 2 >= (BIG_TT ? 0.1 : 1)) out.add('tu vi ≈ ' + Math.round(e.tu_vi * 20) / 10 + ' năm tu luyện');
      if ('tieu_canh_gioi' in e && n(e.tieu_canh_gioi) > 0) out.add('+' + n(e.tieu_canh_gioi) + ' tiểu cảnh giới');
      if ('linh_ngo' in e) out.add('ngộ ' + (safe(() => ct.items.get(e.linh_ngo)?.ten, null) || 'công pháp'));
      if ('y_canh' in e) out.add('+ý cảnh');
      if ('dao_tam' in e) { const x = n(e.dao_tam); if (x >= (BIG_TT ? 1 : 3)) out.add('+' + x + ' đạo tâm'); }
      for (const key of ['add_item', 'roi_quy']) if (key in e) { const id = typeof e[key] === 'string' ? e[key] : e[key] && e[key].id; if (typeof id === 'string' && !id.includes('{')) { const it = safe(() => ct.items.get(id), null); if (it && (it.pham_cap ?? 0) >= (BIG_TT ? 0 : 5)) out.add(it.ten + (PHAM[it.pham_cap] ? ' (' + PHAM[it.pham_cap] + ')' : '')); } else if (BIG_TT && (typeof id === 'string' || key === 'roi_quy')) out.add('🎁 đồ ngẫu nhiên'); }
      if (BIG_TT && 'linh_thach' in e) { const x = n(e.linh_thach); if (x >= 1) out.add('+' + num(x) + ' linh thạch'); }   // 4.3: chế độ tân thủ
      for (const k of ['success', 'failure', 'partial', 'effects', 'then', 'else']) if (Array.isArray(e[k])) bigOfEffects(ct, e[k], out); } return out; };
  const bigOfChoice = (ct, c) => { const s = new Set(); for (const k of ['effects', 'success', 'partial']) bigOfEffects(ct, c && c[k], s); const fail = bigOfEffects(ct, c && c.failure, new Set());
    return [...s, ...[...fail].filter((x) => x.startsWith('⚠')).map((x) => x + ' nếu bại')]; };
  const bigOfEnc = (ct, def) => { if (!def) return []; if (BIG_CACHE.has(def.id)) return BIG_CACHE.get(def.id); const s = new Set(); const seen = new WeakSet();
    const walk = (o, d) => { if (!o || typeof o !== 'object' || d > 6 || seen.has(o)) return; seen.add(o); if (typeof o.text === 'string' && (o.effects || o.success)) for (const x of bigOfChoice(ct, o)) if (!x.startsWith('⚠')) s.add(x); for (const v of Array.isArray(o) ? o : Object.values(o)) walk(v, d + 1); };
    walk(def.choices, 0); walk(def.scenes, 0);
    let l = [...s]; for (const pre of ['tu vi ≈ ', 'tu luyện ~']) { const xs = l.filter((x) => x.startsWith(pre)); if (xs.length > 1) { const best = xs.reduce((p, q) => (parseFloat(q.slice(pre.length)) > parseFloat(p.slice(pre.length)) ? q : p)); l = l.filter((x) => !x.startsWith(pre) || x === best); } }
    const r = l.slice(0, 4); BIG_CACHE.set(def.id, r); return r; };
  // lựa chọn đang hiện trên màn sự kiện ↔ lựa chọn gốc trong dữ liệu (khớp chữ theo mẫu {biến})
  const choiceDefs = (def) => { const out = []; const seen = new WeakSet(); const walk = (o, d) => { if (!o || typeof o !== 'object' || d > 6 || seen.has(o)) return; seen.add(o);
      if (typeof o.text === 'string' && (o.effects || o.success || o.failure || o.check)) out.push({ o, re: new RegExp('^' + o.text.replace(/[.*+?^$()|[\]\\]/g, '\\$&').replace(/\\?\{[^}]*\\?\}/g, '.+') + '$') });
      for (const v of Array.isArray(o) ? o : Object.values(o)) walk(v, d + 1); }; walk(def.choices, 0); walk(def.scenes, 0); return out; };
  // báo Hộp tin chỉ món thật lớn (bỏ tu vi / tu luyện dưới 3 năm, tâm ma giảm ít)
  const manh = (x) => !/^(−[34] tâm ma|tu vi ≈ [0-2](\.\d)? năm|tu luyện ~[0-2](\.\d)? năm)/.test(x);
  // sự kiện quanh đây có phần thưởng lớn: báo vàng một lần mỗi nơi
  const kiemSuKienLon = () => { if (CFG.suKienLon === false) return; const ctx = ctxNow(); if (!ctx) return; const run = ctx.run; if (run.realmTrip || run.active || run.tran) return;
    const tam = safe(() => C('kernel/realms').CANH_GIOI[run.nhanVat.canhGioi].tamDiLai, null); const W = ctx.world || safe(() => TT.game.readCtx().world, null);
    for (const n of Object.values(run.nodes || {})) { if (!n || !n.encounter || (n.hetHanNam !== undefined && n.hetHanNam <= run.nam)) continue;
      if (!(W && W.distance && typeof tam === 'number' && safe(() => W.distance(run.viTri, n.slot) <= tam, false))) continue;
      const def = safe(() => ctx.content.encounters.get(n.encounter), null); const big = bigOfEnc(ctx.content, def).filter(manh); if (!big.length) continue; const ty = travelY(ctx, n.slot);
      notify('hen', 'sklon|' + n.slot + '|' + n.encounter, '💎 ' + (def.ten || 'Sự kiện') + ' ở ' + placeName(ctx, n.slot), 'Có thể được: ' + big.join(', ') + (ty !== null ? ' · ' + diMat(ty) : '') + (n.hetHanNam ? ' · còn ' + yrs(n.hetHanNam - run.nam) : '') + '. Kết quả còn tùy lựa chọn và may rủi.', { slot: n.slot, het: n.hetHanNam ?? null, lv: 'vang', noi: [{ slot: n.slot, enc: n.encounter }] }); } };
/*@HET moi310*/
/*@KHOI tim_chung v1*/
  // ───── 4.1 · TÌM CHUNG: một ô tìm cho mọi thứ trong game, nằm đầu nhóm 🔍 Tìm ─────
  // Chỉ tìm thứ trong game (không tìm mục của mod). Không lộ thứ game giấu: theo Hé lộ (visible / biet).
  const TIM_LOAI = [['all', 'Tất cả'], ['mon', '🎒 Món'], ['quai', '👹 Quái'], ['don', '📜 Đơn phương'], ['noi', '📍 Nơi · Bí cảnh'], ['tong', '👤 Người'], ['sk', '❗ Sự kiện']];
  const TIM_GOI = [['💊 Đan dược', 'mon', '', 'dan_duoc'], ['🌿 Linh dược', 'mon', '', 'linh_duoc'], ['📜 Công pháp', 'mon', '', 'cong_phap'], ['❗ Sự kiện sắp tới', 'sk', '', 'sap'], ['🌀 Bí cảnh', 'noi', 'bí cảnh', '']];
  const TIM = { q: lsGet('timQ', ''), loai: lsGet('timLoai', 'all'), loc: '', mo: '', pham: 0, hop: false, ban: false, ve: () => {} };   // 4.3.3: lọc món như màn đặt hàng
  let TIM_LOAI_MON = null; const timLoaiMon = (ctx) => { if (TIM_LOAI_MON) return TIM_LOAI_MON; const c = new Map(); for (const it of ctx.content.items.values()) if (it.loai && it.loai !== 'don_phuong') c.set(it.loai, (c.get(it.loai) || 0) + 1); TIM_LOAI_MON = [...c.entries()].sort((a, b) => b[1] - a[1]).slice(0, 12).map((x) => x[0]); return TIM_LOAI_MON; };
  const timLocMon = () => !!(TIM.loc || TIM.pham || TIM.hop || TIM.ban);
  const timDa = () => lsGet('timDa', []);
  const ghiDa = (q) => { q = String(q || '').trim(); if (q.length < 2) return; lsSet('timDa', [q].concat(timDa().filter((x) => x !== q)).slice(0, 5)); };
  let NORM_ITEM = null; const nItem = (ctx, it) => { if (!NORM_ITEM) NORM_ITEM = new Map(); let v = NORM_ITEM.get(it.id); if (v === undefined) { v = norm(it.ten); NORM_ITEM.set(it.id, v); } return v; };
  const khop = (n, q) => khopTen(n, q);
  const sapXep = (arr) => arr.sort((a, b) => b.d - a.d || a.ten.localeCompare(b.ten, 'vi'));
  function timMon(ctx, q, loc, max, f) {
    const nv = ctx.run.nhanVat; const tui = nv.tuiDo || {}; const out = []; const cg = nv.canhGioi || 0;
    for (const it of ctx.content.items.values()) { if (it.loai === 'don_phuong') continue; if (loc && it.loai !== loc) continue; if (loc && !q && !(f && f.pham) && (it.canh_gioi || 0) > cg + 1) continue;
      if (f) { if (f.pham && (it.pham_cap || 0) !== f.pham) continue; if (f.hop) { const ic = it.canh_gioi ?? cg; if (ic < cg - 1 || ic > cg + 1) continue; } if (f.ban && !(SHOP.idx && SHOP.idx.get(it.id))) continue; }
      let k = khop(nItem(ctx, it), q); if (!k && q && q.length >= 4 && norm(it.mo_ta || '').includes(q)) k = 0.5; if (!k) continue; out.push({ ten: it.ten, d: k * 10 + (tui[it.id] ? 5 : 0) + (CFG.watch.includes(it.id) ? 3 : 0), it }); }
    return sapXep(out).slice(0, max);
  }
  function timQuai(ctx, q, max) { const out = []; for (const en of ctx.content.enemies.values()) { const k = khop(norm(en.ten), q); if (k && q) out.push({ ten: en.ten, d: k * 10 - Math.abs((en.canh_gioi || 0) - (ctx.run.nhanVat.canhGioi || 0)), en }); } return sapXep(out).slice(0, max); }
  function timDon(ctx, q, max) { const out = []; const m = ctx.content.donPhuong; if (!m || !q) return out;
    for (const d of m.values()) { const ra = itemName(ctx, d.ra); const k = Math.max(khop(norm(d.ten || ''), q), khop(norm(ra), q)); if (k) out.push({ ten: d.ten || ra, d: k * 10, dp: d, ra }); } return sapXep(out).slice(0, max); }
  function timNoi(ctx, q, max) { const out = []; const seen = new Set(); if (!q) return out;
    for (const s of safe(() => ctx.world.slotsNear(ctx.run.viTri, 1e9), []) || []) { const t = placeName(ctx, s.id); if (seen.has(t) || !visible(ctx, s.id)) continue;
      const loai = norm(String(safe(() => ctx.world.info(s.id)?.diaDanh?.loai, '') || '').replace(/_/g, ' ')); const k = Math.max(khop(norm(t), q), q.length > 2 && loai.includes(q) ? 1 : 0);
      if (k) { seen.add(t); const ty = travelY(ctx, s.id); out.push({ ten: t, d: k * 10 - Math.min(9, (ty ?? 50) / 5), slot: s.id }); } } return sapXep(out).slice(0, max); }
  function timTong(ctx, q, loc, max) { const out = []; const W = C('world/faction'); const nam = ctx.run.nam; const td = new Map();
    for (const e of ctx.run.theGioi?.dangDien || []) if (e.id === 'world.tong_mon_tuyen_do' && e.slot) td.set(e.slot, e);
    if (false) for (const sl of ctx.world.slots || []) { const inf = safe(() => (ctx.world.info(sl.id).diaDanh?.loai === 'tong_mon' ? W.sectInfo(ctx, sl.id) : null), null); const p = inf?.place; if (!p || (p.an && !CFG.heLo)) continue;   // 4.2: tông môn đã có ở Hồng Trần → Tông môn
      if (loc === 'tuyen' && !td.get(sl.id)) continue; const k = khop(norm(p.ten + ' ' + (p.phai || '')), q); if (!k && q) continue;
      out.push({ ten: p.ten, d: k * 10 + (td.get(sl.id) ? 5 : 0), slot: sl.id, ma: inf.evil || p.chinh_ma === 'ma', td: td.get(sl.id), nam }); }
    if (q && loc !== 'tuyen') for (const [id, n] of Object.entries(ctx.run.npc || {})) { const ten = n.ten || safe(() => ctx.content.npc.get(id)?.ten, '') || ''; const k = khop(norm(ten), q); if (k) out.push({ ten, d: k * 10, npc: id, n }); }
    return sapXep(out).slice(0, max); }
  function timSk(ctx, q, loc, max) { const nam = ctx.run.nam; const out = [];
    for (const e of safe(() => buildHen(ctx), []) || []) { if (!(e.biet || CFG.heLo)) continue; const k = khop(norm(e.ten), q); if (!k && q) continue; if (loc === 'sap' && e.hen < nam) continue;
      out.push({ ten: e.ten, d: k * 10 - Math.max(0, e.hen - nam) / 10, e }); } return sapXep(out).slice(0, max); }
  const qtBtn = (key, ten, slot, kind, nam0) => { const on = !!(CFG.quanTam || {})[key]; const b = btn(on ? '⭐' : '☆', () => { CFG.quanTam = CFG.quanTam || {}; if (CFG.quanTam[key]) delete CFG.quanTam[key]; else CFG.quanTam[key] = { ten, slot, kind, nam: nam0 ?? null }; saveCfg(); act('quan tâm ' + key); cdChay('kiem', runChecks); TIM.ve && TIM.ve(); }, 'nut-nho'); b.title = on ? 'Bỏ quan tâm' : 'Quan tâm: tới gần thì Hộp tin báo'; return b; };
  const hangKQ = (ten, mo, nut, chiTiet, ic) => { const r = el('div', 'display:grid;gap:2px;padding:6px 2px;border-top:1px solid var(--vien-hud,#cbbd9f)');
    const top = el('div', 'display:flex;align-items:center;gap:6px'); if (ic) top.append(ic); const t = el('div', 'flex:1;min-width:0'); t.append(el('div', 'font-weight:700;' + F(14), ten)); if (mo) t.append(el('div', S.sub, mo));
    top.append(t); for (const n of nut) if (n) top.append(n); r.append(top);
    if (chiTiet) { const ct = el('div'); ct.style.display = 'none'; const b = btn('▸', () => { const mo2 = ct.style.display === 'none'; ct.style.display = mo2 ? '' : 'none'; b.textContent = mo2 ? '▾' : '▸'; if (mo2 && !ct.children.length) safe(() => ct.append(chiTiet())); }, 'nut-nho'); top.append(b); r.append(ct); }
    return r; };
  function veKQ(ctx, list, q, loai, loc) {
    const nam = ctx.run.nam; const tui = ctx.run.nhanVat.tuiDo || {}; const tat = loai === 'all'; const MAX = tat ? 6 : 30; let tong = 0;
    const nhomKQ = (ten, rows) => { if (!rows.length) return; tong += rows.length; if (tat) list.append(el('div', 'font-weight:700;color:#7a1f1a;margin-top:6px;' + F(13), ten)); for (const r of rows) list.append(r); };
    if (loai === 'mon' && TIM.ban && !SHOP.idx && !SHOP.busy) safe(() => buildShopIndex(ctx, () => TIM.ve()));
    if (tat || loai === 'mon') nhomKQ('🎒 Món', timMon(ctx, q, loai === 'mon' ? loc : '', loai === 'mon' ? 60 : MAX, loai === 'mon' ? TIM : null).map((x) => { const it = x.it; const co = tui[it.id];
      const w = CFG.watch.includes(it.id); const b = btn(w ? '⭐' : '☆', () => { toggleWatch(it.id, it.ten); TIM.ve && TIM.ve(); }, 'nut-nho'); b.title = w ? 'Đang canh (Canh đồ)' : 'Canh món này: Mèo báo đấu giá, quái mang món';
      const sh = SHOP.idx && SHOP.idx.get(it.id); let ban = ''; let slB = null; if (sh && sh.length) { const g0 = sh.map((x) => ({ x, ty: travelY(ctx, x.slot) ?? 1e9 })).sort((a1, b1) => a1.ty - b1.ty)[0]; ban = '🏪 ' + g0.x.ten + ' · ' + placeName(ctx, g0.x.slot); slB = g0.x.slot; }
      return hangKQ(it.ten, [loaiName(it.loai), PHAM[it.pham_cap] || '', it.gia ? 'giá ' + num(it.gia) : '', co ? '🎒 có ' + co : '', ban].filter(Boolean).join(' · '), [b, slB ? goBtn(ctx, slB) : null], () => itemCard(ctx, it), safe(() => icon(it.id, 30), null)); }));
    if ((tat || loai === 'mon') && q && !SHOP.idx && !SHOP.busy) safe(() => buildShopIndex(ctx, () => TIM.ve()));
    if (tat || loai === 'quai') nhomKQ('👹 Quái', timQuai(ctx, q, MAX).map((x) => { const c = enemyCard(ctx, x.en); return hangKQ(x.en.ten, (c.querySelector('div:nth-child(2)') || {}).textContent || realmName(x.en.canh_gioi || 0, 0), []); }));
    if (tat || loai === 'don') nhomKQ('📜 Đơn phương', timDon(ctx, q, MAX).map((x) => { const nl = (x.dp.chu || []).map((c) => itemName(ctx, c.id) + ' ' + (tui[c.id] || 0) + '/' + c.so); const du = (x.dp.chu || []).every((c) => (tui[c.id] || 0) >= c.so);
      return hangKQ(x.ten, 'Ra: ' + x.ra + ' · ' + (du ? '✓ đủ nguyên liệu' : 'cần: ' + nl.join(', ')) + (x.dp.linh_thach ? ' · ' + num(x.dp.linh_thach) + ' linh thạch' : ''), []); }));
    if (tat || loai === 'noi') nhomKQ('📍 Nơi · Bí cảnh', timNoi(ctx, q, MAX).map((x) => { const ty = travelY(ctx, x.slot); const info = safe(() => ctx.world.info(x.slot), {});
      return hangKQ(x.ten, [String(info?.diaDanh?.loai || '').replace(/_/g, ' '), explored(ctx, x.slot) ? 'đã ghé' : 'chưa ghé', ty !== null ? diMat(ty) : ''].filter(Boolean).join(' · '), [qtBtn('noi|' + x.slot, x.ten, x.slot, 'noi', null), goBtn(ctx, x.slot)]); }));
    if (tat || loai === 'tong') nhomKQ('👤 Người', timTong(ctx, q, '', MAX).map((x) => {
      if (x.npc) { const ri = relInfo(x.npc); const slot = ri?.place?.slot; const lab = (DANH_PHAN.find((d) => d[0] === x.n.danhPhan) || [0, x.n.danhPhan || 'chưa quen'])[1];
        return hangKQ('👤 ' + x.ten, lab + ' · hảo cảm ' + Math.round(x.n.haoCam || 0) + (slot && x.n.song !== false ? ' · ' + diMat(travelY(ctx, slot)) : ''), [slot && x.n.song !== false ? goBtn(ctx, slot) : null]); }
      const ty = travelY(ctx, x.slot); return hangKQ(x.ten, (x.ma ? 'tà' : 'chính') + (ty !== null ? ' · ' + diMat(ty) : '') + (x.td ? ' · 🟢 tuyển đồ tới năm ' + Math.floor(x.td.denNam) : ''), [qtBtn('tm|' + x.slot, 'Tông môn ' + x.ten, x.slot, 'tm', x.td ? x.td.tuNam : null), goBtn(ctx, x.slot)]); }));
    if (tat || loai === 'sk') nhomKQ('❗ Sự kiện', timSk(ctx, q, loai === 'sk' ? loc : '', MAX).map((x) => { const e = x.e; const ty = e.slot ? travelY(ctx, e.slot) : null;
      return hangKQ(e.ten, (e.hen > nam ? 'còn ' + yrs(e.hen - nam) : 'đang diễn') + (e.slot ? ' · ' + placeName(ctx, e.slot) : '') + (ty !== null ? ' · ' + diMat(ty) : '') + (ty !== null && e.hen > nam && ty > e.hen - nam ? ' · ⚠ đi không kịp' : ''), [qtBtn('sk|' + (e.key || e.ten + '|' + e.slot), e.ten, e.slot, 'sk', e.hen), e.slot ? goBtn(ctx, e.slot) : null]); }));
    if (!tong) list.append(el('div', S.sub + ';padding:6px 2px', q ? 'Chưa tìm thấy' + (loai !== 'all' ? ' trong ' + TIM_LOAI.find((x) => x[0] === loai)[1].replace(/^\S+\s/, '') + ' · thử bỏ lọc' : '') + ' hoặc gõ không dấu.' + (CFG.heLo ? '' : ' Thứ game còn giấu chỉ hiện khi bật Hé lộ.') : 'Gõ tên món, quái, nơi, tông môn, sự kiện… hoặc chạm một gợi ý.'));
  }
  const TIM_CHU = new WeakMap(); TIM.ve = () => { for (const st of TIM_ST) safe(() => st.ve()); }; const TIM_ST = new Set();
  function timChung(ctx, chu) {
    // mỗi khung mod giữ nguyên 1 ô tìm qua các lần vẽ lại (đang gõ không mất chữ, không mất con trỏ)
    const st0 = chu && TIM_CHU.get(chu);
    if (st0 && ctx) { requestAnimationFrame(() => { safe(() => st0.ve()); if (st0.dangGo) { st0.inp.focus(); const n = st0.inp.value.length; safe(() => st0.inp.setSelectionRange(n, n)); } }); return st0.p; }
    const p = el('div', 'display:grid;gap:6px;margin:14px 0 8px'); p.className = 'htt-tim-chung';
    if (!ctx) { p.append(el('div', S.sub, 'Vào kiếp chơi để tìm.')); return p; }
    const o = el('div', 'position:relative');
    const inp = el('input', 'width:100%;box-sizing:border-box;padding:11px 40px 11px 42px;border:2px solid #7a1f1a;border-radius:12px;background:#fffaf0;color:var(--muc,#2b2b2b);' + F(16));
    inp.type = 'text'; inp.autocomplete = 'off'; inp.placeholder = 'Tìm món, quái, nơi, sự kiện…'; inp.value = TIM.q; inp.setAttribute('enterkeyhint', 'search');
    const kinh = el('div', 'position:absolute;left:10px;top:50%;transform:translateY(-50%);pointer-events:none'); kinh.append(inkIcon('i_tra', 24));
    const xoa = btn('✕', () => { inp.value = ''; TIM.q = ''; TIM.loc = ''; lsSet('timQ', ''); ve(); inp.focus(); }, 'nut-nho'); xoa.style.cssText += ';position:absolute;right:6px;top:50%;transform:translateY(-50%);border:none;background:transparent;min-height:32px';
    o.append(kinh, inp, xoa); o.style.cssText += ';position:sticky;z-index:4;background:var(--giay,#f3ead6);padding:4px 0';
    requestAnimationFrame(() => safe(() => { const r = p.closest('.htt-root'); const pin = r && [...r.children].find((x) => x.style && x.style.position === 'sticky'); o.style.top = (pin ? pin.offsetHeight : 0) + 'px'; }));
    const chips = el('div', 'display:flex;gap:6px;overflow-x:auto;white-space:nowrap;padding-bottom:2px;-webkit-overflow-scrolling:touch'); chips.dataset.cuon = '1';
    const phu = el('div', 'display:grid;gap:4px'); const list = el('div', 'display:grid;min-width:0');
    p.append(o, chips, phu, list);
    const ve = () => { const q = norm(TIM.q); const ctx2 = ctxNow() || ctx;
      chips.replaceChildren(); for (const [k, l] of TIM_LOAI) { const on = TIM.loai === k; const b = btn(l, () => { TIM.loai = k; TIM.loc = ''; lsSet('timLoai', k); act('lọc tìm ' + k); ve(); }, on ? 'nut-chinh' : 'nut-phu'); b.style.cssText += ';border-radius:16px;padding:5px 11px;flex:0 0 auto'; chips.append(b); }
      phu.replaceChildren(); list.replaceChildren(); xoa.style.visibility = TIM.q ? 'visible' : 'hidden';
      if (TIM.loai === 'mon') safe(() => {   // 4.3.3: lọc như màn đặt hàng của game — loại · phẩm · hợp cảnh giới · đang bán
        const hang = (L) => { const r = el('div', 'display:flex;gap:5px;overflow-x:auto;white-space:nowrap;padding-bottom:2px;-webkit-overflow-scrolling:touch'); r.dataset.cuon = '1'; for (const b of L) { b.style.cssText += ';border-radius:14px;padding:3px 10px;flex:0 0 auto;min-height:30px;' + F(12.5); r.append(b); } return r; };
        const chip = (l, on, f) => btn(l, () => { f(); act('lọc món'); ve(); }, on ? 'nut-chinh' : 'nut-phu');
        phu.append(hang([chip('Mọi loại', !TIM.loc, () => { TIM.loc = ''; }), ...timLoaiMon(ctx2).map((l) => chip(loaiName(l), TIM.loc === l, () => { TIM.loc = TIM.loc === l ? '' : l; }))]));
        phu.append(hang([chip('Mọi phẩm', !TIM.pham, () => { TIM.pham = 0; }), ...[1, 2, 3, 4, 5, 6, 7, 8].filter((k) => PHAM[k]).map((k) => chip(PHAM[k], TIM.pham === k, () => { TIM.pham = TIM.pham === k ? 0 : k; })),
          chip('🎯 Hợp cảnh giới', TIM.hop, () => { TIM.hop = !TIM.hop; }), chip('🏪 Đang bán', TIM.ban, () => { TIM.ban = !TIM.ban; })]));
        if (timLocMon()) { const xo = btn('✕ Bỏ lọc', () => { TIM.loc = ''; TIM.pham = 0; TIM.hop = false; TIM.ban = false; ve(); }, 'nut-nho'); xo.style.justifySelf = 'start'; phu.append(xo); } });
      if (!q && !(TIM.loai === 'mon' ? timLocMon() : TIM.loc)) {
        const qts = Object.entries(CFG.quanTam || {}); const nW = CFG.watch.length; const da = timDa();
        const hang = el('div', 'display:flex;gap:6px;flex-wrap:wrap');
        const moFold = (k) => { TIM.mo = TIM.mo === k ? '' : k; ve(); };
        hang.append(btn('⭐ Quan tâm (' + (qts.length + nW) + ') ' + (TIM.mo === 'qt' ? '▴' : '▾'), () => moFold('qt'), 'nut-nho'), btn('🕘 Đã tìm ' + (TIM.mo === 'da' ? '▴' : '▾'), () => moFold('da'), 'nut-nho'));
        phu.append(hang);
        if (TIM.mo === 'qt') { const box = el('div', 'display:grid;gap:0'); const nam = ctx2.run.nam;
          for (const id of CFG.watch) box.append(hangKQ(itemName(ctx2, id), 'Đang canh: Mèo báo đấu giá, quái mang món', [btn('✕', () => { toggleWatch(id, itemName(ctx2, id)); ve(); }, 'nut-nho')], null, safe(() => icon(id, 28), null)));
          for (const [k, v] of qts.sort((x, y) => (x[1].nam ?? 1e9) - (y[1].nam ?? 1e9))) box.append(hangKQ(v.ten, [v.nam ? (v.nam > nam ? 'còn ' + yrs(v.nam - nam) : 'đang diễn') : '', v.slot ? placeName(ctx2, v.slot) : ''].filter(Boolean).join(' · '), [v.slot ? goBtn(ctx2, v.slot) : null, btn('✕', () => { delete CFG.quanTam[k]; saveCfg(); ve(); }, 'nut-nho')]));
          if (!box.children.length) box.append(el('div', S.sub, 'Chưa quan tâm gì. Chạm ☆ ở kết quả tìm để thêm.')); phu.append(box); }
        if (TIM.mo === 'da') { const box = el('div', 'display:flex;gap:6px;flex-wrap:wrap'); for (const t of da) box.append(btn(t, () => { inp.value = t; TIM.q = t; lsSet('timQ', t); ve(); }, 'nut-nho'));
          if (da.length) box.append(btn('✕ Xoá', () => { lsSet('timDa', []); ve(); }, 'nut-nho')); else box.append(el('div', S.sub, 'Chưa tìm gì.')); phu.append(box); }
        const goi = el('div', 'display:flex;gap:6px;flex-wrap:wrap;align-items:center'); goi.append(el('span', S.sub, 'Hay tìm:'));
        for (const [l, k, q0, loc] of TIM_GOI) goi.append(btn(l, () => { TIM.loai = k; TIM.loc = loc; lsSet('timLoai', k); if (q0) { inp.value = q0; TIM.q = q0; } act('gợi ý tìm ' + l); ve(); }, 'nut-nho'));
        phu.append(goi);
        if (!(TIM.loai === 'mon' ? timLocMon() : TIM.loc)) return;
      }
      safe(() => veKQ(ctx2, list, q, TIM.loai, TIM.loc));
    };
    const st = { p, inp, dangGo: false, ve: () => { if (p.isConnected) ve(); else if (!chu || !chu.isConnected) TIM_ST.delete(st); } }; TIM_ST.add(st); if (chu) TIM_CHU.set(chu, st);
    inp.addEventListener('focus', () => { st.dangGo = true; }); inp.addEventListener('blur', () => { setTimeout(() => { if (document.activeElement !== inp) st.dangGo = false; }, 50); });
    let t1 = null, t2 = null; inp.addEventListener('input', () => { TIM.q = inp.value; TIM.loc = ''; lsSet('timQ', inp.value); clearTimeout(t1); t1 = setTimeout(() => safe(ve), 150); clearTimeout(t2); t2 = setTimeout(() => ghiDa(inp.value), 1500); });
    inp.addEventListener('keydown', (e) => { if (e.key === 'Enter') { ghiDa(inp.value); inp.blur(); } });
    ve(); return p;
  }
/*@HET tim_chung*/
  /*@KHOI cap_nhat v2*/
  // ───── 4.1 · Cập nhật online (giao diện). Phần tải/kiểm/cài nằm ở KHUNG cuối tệp (window.__HTT_CN).
  // Kiểm: mở game, mỗi 3 tiếng, quay lại tab đã quá 3 tiếng. "Để sau" chỉ cho đúng bản đó tới hôm sau. Cờ khẩn: luôn hiện.
  const CNV = { moi: null, dang: '', loi: '', xem: 0, ve: [] };
  const cnApi = () => (BAN_RIENG ? null : window.__HTT_CN || null);   /* bản riêng: tắt tự cập nhật */
  const cnLoiApi = () => window.__HTT_CN || null;   /* tm2: báo lỗi vẫn dùng khung dù tắt cập nhật */
  const cnLon = (a, b) => { const f = safe(() => cnApi().so, null); return f ? f(a) > f(b) : false; };
  const cnBan = () => { const r = safe(() => TT.state().run, null); if (!r) return ''; if (r.active) return 'đang trong sự kiện'; if (r.realmTrip) return 'đang trong bí cảnh'; if (r.tran || safe(() => TT.state().combat, null)) return 'đang trong trận'; return ''; };
  const cnDoi = () => { for (const f of CNV.ve) safe(f); };
  const CN_GIO = 3 * 3600 * 1000;   /* 4.6: 3 giờ */
  let cnLan = 0;
  async function kiemBanMoi(tay) {
    const api = cnApi(); if (!api) return;
    if (!navigator.onLine) { if (tay) { CNV.loi = 'Máy đang không có mạng.'; cnDoi(); } return; }
    if (CNV.dang) return; CNV.dang = 'kiem'; CNV.loi = ''; cnLan = Date.now(); cnDoi();
    try { const k = await api.kiem(); CNV.xem = Date.now();
      if (cnLon(k.ver, VER)) { CNV.moi = k; if (!tay) setTimeout(() => safe(() => cnNgam(k)), 1500); }   // 4.3.3: có bản mới thì cài ngầm, không báo
      else CNV.moi = null;
    } catch (e) { if (tay) CNV.loi = String(e && e.message || e).replace(/^Error:\s*/, '') + '.'; }
    CNV.dang = ''; cnDoi();
  }
  // 4.3.3: cài ngầm lúc rảnh — tải, kiểm chữ ký, cài sẵn; áp dụng ở lần mở game sau (không tải lại trang, không sao lưu, không báo)
  let CN_THU = 0;
  const cnSan = () => !!(CFG.cnCho && cnLon(CFG.cnCho.ver, VER));   /* 4.6: đã tải sẵn bản mới */
  function cnDotVe() { if (FAB && FAB._cn) FAB._cn.style.display = cnSan() ? 'block' : 'none'; }
  async function cnNgam(k) { const api = cnApi(); if (!api || !k || CNV.dang) return; if (CFG.cnCho && CFG.cnCho.ver === k.ver) return;
    if (safe(() => navigator.connection && navigator.connection.saveData, false)) return;   // tiết kiệm dữ liệu: chờ lần mở game
    if (cnBan()) { if (++CN_THU < 40) setTimeout(() => safe(() => cnNgam(k)), 2 * 60 * 1000); return; }   // có trận / sự kiện / bí cảnh / tự săn: chờ
    await new Promise((ok) => ranh(ok, 4000)); CNV.dang = 'ngam'; try { const g = await api.tai(); if (!cnLon(g.nhan.ver, VER)) throw new Error('không mới hơn'); await api.cai(g);
      CFG.cnCho = { ver: g.nhan.ver, khan: g.nhan.khan || '' }; saveCfg(); CNV.moi = null; act('cài ngầm ' + g.nhan.ver); safe(cnDotVe); } catch (e) { act('cài ngầm lỗi: ' + String(e && e.message || e).slice(0, 60)); }
    CNV.dang = ''; cnDoi(); }
  async function capNhatNgay() {
    const api = cnApi(); const k = CNV.moi; if (!api || !k || CNV.dang) return; const ban = cnBan();
    if (ban) { toast('Bạn ' + ban + '. Xong việc đang làm rồi bấm Cập nhật.'); return; }
    CNV.dang = 'cai'; CNV.loi = ''; cnDoi(); act('cập nhật lên ' + k.ver);
    try { const g = await api.tai(); if (!cnLon(g.nhan.ver, VER)) throw new Error('bản trên mạng không mới hơn');
      await api.cai(g); CFG.cnCho = { ver: g.nhan.ver, khan: g.nhan.khan || '' }; saveCfg(); CNV.moi = null; CNV.dang = ''; cnDoi();
      if (await hoiChac('Đã cài sẵn ' + g.nhan.ver, 'Mở lại game bây giờ để dùng bản mới? Không thì bản mới tự áp dụng ở lần mở game sau.')) setTimeout(() => location.reload(), 300); }
    catch (e) { CNV.dang = ''; CNV.loi = 'Không tự cài được: ' + String(e && e.message || e).replace(/^Error:\s*/, '') + '. Làm tay: Cấu hình → Mods → Cài mod → Chọn tệp mod mới.'; cnDoi(); }
  }
  const moMuc = (o) => { CFG.nhom = o[0]; CFG.sub = CFG.sub || {}; CFG.sub['g_' + o[0]] = o[1]; saveCfg(); WIN.open(); };
  let KCN = null;
  const khungNho = (tieuDe, dong, nut, mau) => {
    const k = el('div', 'position:fixed;z-index:2147483000;max-width:290px;padding:10px 12px;background:var(--giay,#f3ead6);color:var(--muc,#2b2b2b);border:2px solid ' + (mau || '#7a1f1a') + ';border-radius:10px;box-shadow:0 4px 14px rgba(0,0,0,.25);' + F(13));
    k.className = 'htt-khung-cn'; k.append(el('div', 'font-weight:700;color:' + (mau || '#7a1f1a') + ';margin-bottom:4px', tieuDe));
    for (const d of dong) if (d) k.append(el('div', 'margin-bottom:4px;line-height:1.4', d));
    const r = el('div', 'display:flex;gap:6px;justify-content:flex-end;margin-top:4px'); for (const b of nut) r.append(b); k.append(r); document.body.append(k);
    const fr = safe(() => FAB && FAB.getBoundingClientRect(), null); const W = innerWidth, H = innerHeight; const kr = k.getBoundingClientRect();
    let x = fr ? fr.left - kr.width - 8 : W - kr.width - 12; let y = fr ? fr.top + fr.height / 2 - kr.height / 2 : H - kr.height - 90;
    if (x < 8) x = fr ? Math.min(W - kr.width - 8, fr.right + 8) : 8; y = Math.max(8, Math.min(H - kr.height - 8, y));
    k.style.left = Math.max(8, x) + 'px'; k.style.top = y + 'px'; return k;
  };
  function hienKhungCN() {
    safe(() => { const k = CNV.moi; if (!k || KCN) return; const hom = new Date().toDateString();
      if (!k.khan && lsGet('desau41', '') === k.ver + '|' + hom) return;
      const tat = () => { safe(() => KCN.remove()); KCN = null; };
      const cn = btn('⬇ Cập nhật ngay', () => { tat(); capNhatNgay(); }, 'nut-chinh'); cn.style.cssText += ';background:#a8322a;color:#fff;font-weight:700;border-color:#7a1f1a';
      const nut = [cn]; if (!k.khan) nut.unshift(btn('Để sau', () => { lsSet('desau41', k.ver + '|' + hom); tat(); }));
      KCN = khungNho((k.khan ? '🚨 Cần cập nhật ' : '⬇ Có bản mới ') + k.ver, [k.khan, k.ghi], nut, k.khan ? '#b8322a' : null); });
  }
  // sau khi lên bản mới: "Có gì mới" hiện 1 lần
  function coGiMoi(c) {
    const moi = (c.moi && c.moi.length ? c.moi : (c.ghi ? [c.ghi] : [])).slice(0, 6);
    let k = null; const ok = btn('Đóng', () => safe(() => k.remove()), 'nut-chinh');
    k = khungNho('✓ Đã lên ' + VER + ' · Có gì mới', moi.map((x) => '• ' + x), [btn('📝 Xem thêm', () => { safe(() => k.remove()); safe(() => moMuc(['them', 'gt'])); }), ok]);
  }
  // ô đầu Thêm → Cài đặt: Phiên bản · Cập nhật · Có gì mới · Về bản trước · 🐞 Báo lỗi
  function hopCapNhat() {
    const box = el('div', 'margin:0 0 10px;padding:8px 10px;border:1.5px solid #7a1f1a;border-radius:10px;background:var(--giay,#f3ead6)');
    const ve = () => { box.textContent = ''; const g = CNV.moi;   // 4.2: gọn 1 dòng; bỏ nút về bản cũ (vẫn tự quay về khi bản mới lỗi + nút cứu hộ)
      const cho = CFG.cnCho && cnLon(CFG.cnCho.ver, VER) ? CFG.cnCho.ver : '';
      const tt = CNV.dang === 'kiem' ? '⏳ đang kiểm…' : CNV.dang === 'cai' || CNV.dang === 'ngam' ? '⏳ đang tải bản mới…' : cho ? '⬇ đã tải sẵn ' + cho + ' · mở lại game để dùng' : g ? '⬆ có bản ' + g.ver + ' · sẽ tự cài lúc rảnh' : CNV.loi ? '' : CNV.xem ? '✓ mới nhất' : '';
      const h1 = el('div', 'display:flex;align-items:center;gap:6px;flex-wrap:wrap;padding-right:24px'); h1.append(el('span', 'font-weight:700;color:#7a1f1a;' + F(13), '📦 ' + VER), el('span', 'flex:1;min-width:0;color:' + (g ? '#a8322a' : '#2f7a3f') + ';' + F(12.5), tt));
      const moi = btn('📝 Có gì mới', () => { const c = safe(() => cnApi().co(), null) || {}; coGiMoi(c.toi === VER ? c : { moi: MOI_BAN_431 }); }, 'nut-nho'); moi.style.cssText += ';min-height:28px;padding:2px 8px;' + F(12);
      const kb = btn('🔄', () => { if (CNV.dang) return; if (CNV.moi) capNhatNgay(); else kiemBanMoi(true); }, 'nut-nho'); kb.title = 'Kiểm bản mới'; kb.setAttribute('aria-label', 'Kiểm bản mới'); kb.style.cssText += ';min-height:28px;min-width:34px;padding:2px 6px';
      h1.append(moi, kb); box.append(h1);
      if (cho) { const dn = btn('↻ Dùng ngay ' + cho, async () => { if (cnBan()) { toast('Bạn ' + cnBan() + '. Xong việc rồi bấm lại.'); return; } if (AUTO.on) autoStop('Dừng để mở bản mới.', true); act('dùng ngay ' + cho); setTimeout(() => location.reload(), 200); }, 'nut-chinh'); dn.style.cssText += ';display:block;width:100%;margin:6px 0 0'; box.append(dn); }   /* 4.6 */
      if (false) { const b = btn('', () => {}, 'nut-chinh');   // 4.3.3: bỏ nút cập nhật to (cài ngầm) b.style.cssText += ';display:block;width:100%;margin:6px 0 2px;padding:7px;font-weight:700;' + F(14) + ';background:#a8322a;color:#fff'; box.append(b);
        if (g.khan || g.ghi) box.append(el('div', S.txt + (g.khan ? ';color:#b8322a;font-weight:700' : ''), (g.khan ? '🚨 ' + g.khan : g.ghi))); }
      if (CNV.loi) box.append(el('div', S.txt + ';color:#b8322a', CNV.loi));
      { const mdl = modDoiLuat(); if (mdl) box.append(el('div', 'padding:6px 9px;margin:6px 0 0;border-radius:8px;background:#fbe9e6;border:1px solid #d9958c;color:#7a1f1a;' + F(12.5), '⚠️ Kiếp này đang ghi mod đổi luật: ' + mdl + '. Game tạm khóa Tỉ thí. Hỗ Trợ Tân Thủ chỉ đọc, không đổi luật.')); }   // 4.4
      if (typeof DecompressionStream !== 'function') box.append(el('div', S.txt + ';color:#8a5a00', '📱 Trình duyệt máy này cũ (cần iOS 16.4+ / Chrome 103+) nên chưa tự cập nhật được. Có bản mới thì tải tệp ở nhóm FB / Discord rồi cài tay trong Cấu hình → Mods.'));   // 4.3
      // 🐞 Báo lỗi: 1 dòng thu gọn ngay dưới (bấm mới mở)
      const n = safe(() => cnLoiApi().loi().length, 0);
      const bl = fold('cn_bao_loi', n ? '🐞 Báo lỗi (' + n + ')' : '💬 Góp ý', n ? 'Có lỗi ghi trên máy · chạm để gửi' : 'Chạm để gửi góp ý', (b) => {
        b.append(el('div', S.sub, 'Mod chỉ lưu lỗi trên máy bạn, không tự gửi đi đâu. Bấm gửi: mod chép sẵn, bạn chỉ việc dán.'));
        const tx = () => safe(() => cnLoiApi().baoLoi(''), 'Hỗ Trợ Tân Thủ ' + VER);
        const chepRoiMo = async (url, ten) => { const ok = await safe(() => cnLoiApi().chep(tx()), Promise.resolve(false)); if (!url) { toast(ok ? 'Đã chép báo lỗi. Dán vào tin nhắn nhé.' : 'Không chép được, bấm Tải tệp.'); return; } moLink(url, ten, ok ? 'Báo lỗi đã được chép sẵn, bạn dán vào tin nhắn.' : ''); };
        // 4.4: đang dùng bản cũ thì nhắc cập nhật trước (lỗi có thể đã sửa)
        const cho = CFG.cnCho && cnLon(CFG.cnCho.ver, VER) ? CFG.cnCho.ver : ''; const moiV = cho || (CNV.moi && CNV.moi.ver) || '';
        if (moiV) { const w = el('div', 'display:flex;gap:8px;align-items:center;flex-wrap:wrap;padding:7px 9px;margin:6px 0;border-radius:8px;background:#fff4d6;border:1px solid #e0b64a;' + F(12.5));
          w.append(el('span', 'flex:1 1 12em', '⬆ Bạn đang dùng ' + VER + ', đã có ' + moiV + '. ' + (cho ? 'Mở lại game để dùng bản mới rồi thử lại' : 'Cập nhật rồi thử lại') + ', có thể lỗi đã được sửa.'));
          if (!cho) w.append(btn('Cập nhật', () => { if (!CNV.dang) capNhatNgay(); }, 'nut-nho')); b.append(w); }
        const cuN = safe(() => cnLoiApi().loiCu(), 0) || 0; if (cuN) b.append(el('div', S.sub, '(' + cuN + ' lỗi của bản cũ đã ẩn, không chép vào báo lỗi)'));
        { const L = (safe(() => cnLoiApi().loi(), []) || []).slice().reverse(); if (L.length) {   // 4.4.2: mỗi lỗi 1 dòng dễ hiểu, gộp trùng, 3 dòng đầu + Xem thêm
          const gop = []; for (const x of L) { const g = giaiLoi(x); const k = g[1]; const c = gop.find((y) => y.k === k); if (c) c.n += (x.c || 1); else gop.push({ k, ic: g[0], n: x.c || 1, t: x.t }); }
          const box2 = el('div', 'display:grid;gap:4px;margin:6px 0;padding:7px 9px;border-radius:8px;background:var(--nen-hud,#efe6d2);border:1px solid var(--vien-muc)');
          box2.append(el('div', 'font-weight:700;' + F(12.5), 'Mod đọc được:'));
          const moLoi = CFG.blMo === true; const ds = gop.length > 3 && !moLoi ? gop.slice(0, 3) : gop;
          for (const y of ds) { const d0 = new Date(y.t); box2.append(el('div', F(12.5) + ';line-height:1.4', y.ic + ' ' + y.k + (y.n > 1 ? ' (×' + y.n + ')' : '') + ' · ' + String(d0.getHours()).padStart(2, '0') + ':' + String(d0.getMinutes()).padStart(2, '0'))); }
          if (gop.length > 3) { const xt = el('div', 'cursor:pointer;font-weight:700;color:#7a1f1a;' + F(12), moLoi ? '▴ Thu gọn' : '▾ Xem thêm (' + (gop.length - 3) + ' lỗi)'); xt.onclick = () => { CFG.blMo = !moLoi; saveCfg(); rebuildAll(); }; box2.append(xt); }
          box2.append(el('div', S.sub, '🟢 chỉ mất 1 gợi ý · 🟡 1 mục có thể hiện thiếu · 🔴 nên tắt mod và báo ngay')); b.append(box2); } }
        { for (const k of Object.keys(CFG.tat).filter((k0) => CD_TEN[k0])) { const x = CFG.tat[k]; const r = el('div', 'display:flex;gap:8px;align-items:center;' + F(12.5));   // 4.4.4: tính năng đang tắt + Bật lại
            r.append(el('span', 'flex:1;min-width:0', '🔌 Đang tắt: ' + CD_TEN[k] + (x.tu ? ' (tự tắt vì lỗi lặp' + (x.mod ? ', có thể do mod ' + x.mod : '') + ')' : '')), btn('Bật lại', () => { cdDat(k, false); rebuildAll(); }, 'nut-nho')); b.append(r);
            if (x.mod) b.append(el('div', S.sub, 'Hoặc tắt mod ' + x.mod + ' ở Cấu hình → Mods của game.')); }
          const vua = Object.keys(CD_LOI).filter((k) => CD_TEN[k] && !CFG.tat[k] && (CD_LOI[k] || []).length); if (vua.length) { const r = el('div', 'display:flex;gap:6px;flex-wrap:wrap;align-items:center;' + F(12.5)); r.append(el('span', null, 'Tính năng vừa lỗi:'));
            for (const k of vua) r.append(btn('Tắt ' + CD_TEN[k], () => { cdDat(k, true); if (k === 'helo') safe(xoaHL); rebuildAll(); }, 'nut-nho')); b.append(r); } }
        b.append(el('div', S.sub + ';color:#8a5a00', '✍️ Dán xong nhớ ghi tên Discord / FB của bạn để được trả lời.'));
        const kq = el('div', 'display:none;flex-direction:column;gap:6px;margin-top:6px');   // 4.3.3: 1 nút Chép, chép xong mới hiện chỗ dán · 4.4: 3 nút to
        const nutTo = (t, f, chinh) => { const x = btn(t, f, chinh ? 'nut-chinh' : 'nut-phu'); x.style.cssText += ';flex:1 1 0;min-height:38px;font-weight:700;' + F(13.5); return x; };
        const chepBtn = btn('📋 Chép báo lỗi', async () => { const ok = await safe(() => cnLoiApi().chep(tx()), Promise.resolve(false)); kq.replaceChildren(); kq.style.display = 'flex';
          kq.append(el('div', S.sub, ok ? '✓ Đã chép · dán vào:' : 'Không chép được, chụp màn hình gửi giúp nhé.'));
          const r1 = el('div', 'display:flex;gap:8px'); r1.append(nutTo('💬 Discord', () => moLink(DISCORD, 'Discord', 'Dán báo lỗi vào ô chat.'), true), nutTo('📘 FB', () => moLink(FB_GROUP, 'nhóm Facebook', 'Dán báo lỗi vào bài viết hoặc bình luận.'), true));
          const xo = nutTo('🗑 Xóa lỗi cũ', () => { safe(() => cnLoiApi().xoaLoi()); toast('Đã xóa lỗi cũ'); rebuildAll(); }); xo.style.opacity = '.8';
          kq.append(r1, xo); }, 'nut-chinh');
        b.append(chepBtn, kq);
      });
      bl.style.marginTop = '6px';
      box.append(bl); };
    ve(); CNV.ve.push(() => { if (box.isConnected) ve(); }); if (CNV.ve.length > 20) CNV.ve.splice(0, CNV.ve.length - 20); return box;
  }
  const MOI_BAN_44 = ['🗡 4.6.3: Tự săn đi vòng (lượt săn / năm đường), săn hết lượt rồi mới hành tẩu · con game báo thua thì gạch, bị đuổi thì đánh trả nếu vừa sức · bảng xác nhận game chỉ bấm Hủy · khung trạng thái gọn có bộ đếm + 3 việc gần nhất · Đi tới nơi phủ mây tự đi dần', '🗡 4.6.2: Tự săn săn sạch 3 lượt từng vùng, mở rộng dần từ chỗ bắt đầu · trận game không cho tốc chiến thì dùng ⚡ Tự của game đánh · sự kiện tự chọn lựa có lợi theo Hé lộ · xử lý xong việc cần bạn là tự săn tiếp · bỏ bộ đếm, nhật ký 5 dòng', '🗡 4.6.1: Mục Tự Săn làm lại gọn: bấm Chạy rồi rảnh tay · đánh Xanh + Vàng, không đánh quá yếu · bám vùng theo lượt săn của game, hết nhảy lung tung · bị thương tự ăn đan · túi đầy vẫn săn · mở lại game tự săn tiếp', '🗡 4.6.0: Tự săn bám vùng sát sức mình, hết chạy qua lại; kiểu săn nhanh Chắc/Vừa/Liều; bị thương tự ăn đan (tùy chọn); nút Tắt hết auto; bản mới tải ngầm cả lúc săn, chấm xanh trên nút mèo + nút Dùng ngay', '🧬 4.5.0: Thêm mục "Build hợp tư chất" trong Nhân vật — gợi ý công pháp, kinh mạch, tông môn hợp linh căn + thể chất, có nút nhảy tới từng mục; Vinh danh thêm Dương Đức Thắng', '🔮 4.4.4: Hé lộ gọn đẹp hơn ở mọi máy: tu vi ghi số điểm thật, thưởng "nếu thắng" theo mức game chấm trận, tên món tô màu phẩm (輪 = Bất diệt), gặp quá 3 lần thì thu gọn', '🛡 4.4.4: tính năng nào lỗi lặp vì mod khác thì tự tắt riêng nó (có nút Bật lại), không giành chỗ với mod khác; mod nâng trần cảnh giới hiện đúng tên game', '🛠 4.4.3: vá lỗi truyền tống (dests), lỗi Kinh mạch "Chỉ số trước / sau", lỗi chi tiết Dị bảo; game bản cũ không báo lỗi sự kiện', '🔮 4.4.3: Hé lộ Gọn / Đủ (Gọn bỏ săn yêu, đánh vừa sức; chỉ thưởng chắc, hại, đối thủ mạnh, bại cao), tô màu từng phần, giải thích tự đóng · Hộp tin tách Thế cục, gần lên trước, ẩn hẹn không kịp tới', '🐞 4.4.2: Báo lỗi giải thích dễ hiểu từng lỗi (🟢 nhẹ · 🟡 vừa · 🔴 nặng, xung đột mod nào), gộp lỗi trùng, 3 dòng + Xem thêm', '🛠 4.4.1: sửa lỗi knownArrays (gợi ý truyền tống trên bản game mới) · QR Vietcombank to, lưu qua bảng chia sẻ · Vinh danh gọn 3 người · thẻ Nhân vật có huy hiệu cảnh giới', '🎯 Mục tiêu mới: huy hiệu cảnh giới có màu, hiệu ứng; lời giải thích của game; chặng đường tới 🏔 Nhân Gian Chí Tôn', '🔮 Hé lộ: điện thoại hiện sẵn 1 dòng chữ dưới lựa chọn · chạm dấu / chữ không còn bấm nhầm thành chọn', '🎲 Roll trúng là vào kiếp ngay, cả ở màn đầu và màn Luân Hồi · thẻ Bến Vong Xuyên (điểm, Thiên Mệnh, Lộ phí)', '🪷 Mang chướng: chỉ cách phá theo đúng lời game · ⚡ Đột phá: thất bại thì sao', '🐞 Báo lỗi: nút Discord / FB to, nhắc bản mới, ẩn lỗi bản cũ · cảnh báo mod đổi luật', '☕ Ủng Hộ gọn + 🏆 Bảng Vinh Danh'];
  const MOI_BAN_431 = ['🔄 4.3.3: tự cập nhật ngầm, áp dụng lần mở game sau, không làm phiền · ✨ báo đã lên bản mới trên thanh tiêu đề', '🔍 Tìm món lọc như màn đặt hàng: loại · phẩm · hợp cảnh giới · đang bán', '🐞 Báo lỗi 1 nút, gọn dưới 900 chữ · 💾 tự sao lưu mặc định tắt, chỉ nhắc', '🛠 4.3.2: sửa lỗi "reduce" (Lộ trình nay hiện được thời gian bế quan) · báo lỗi gọn 1 dòng', '🔮 Hé lộ còn 1 nút, tự bật từ Phàm Nhân: mỗi lựa chọn sự kiện có dấu 💎 cực ngon · 🎁 lợi · ⚔️ phải đánh · ⚠️ hại · ○ không gì, chạm xem kèm tỉ lệ thật', '⚔️ Biết trước quái mạnh hơn mình · ghi đúng tên đồ sẽ nhận', '🗺 Hé lộ không vẽ lên bản đồ · dị bảo chỉ hiện cái vừa sức', '🧹 Gộp nút Tân thủ / Thành thạo, ⓘ, 💎 cũ vào 1 nút Hé lộ'];
  const MOI_BAN_43 = ['🎒 Túi đồ: đánh dấu Giữ / Bán được / Rác, kèm tiệm gần nhất (mod không tự bán)', '⚔️ Món đang canh: nơi săn, % rơi mỗi trận, 📍 Đi tới chỗ quái sống', '🧘 Kinh mạch thêm mục tiêu Đột phá (tỉ lệ trước → sau) và chọn đường tu', '🎯 Mục tiêu đúng bước kế (Phàm Nhân → Luyện Khí), Hóa Thần max là Đỉnh cao nhân giới, chữ cảnh giới có màu', '🌀 Nút truyền tống phù trên thanh tiêu đề; gợi ý trận truyền tống khi đi bộ không kịp hạn', '🌾 Thu linh điền, 🍖 cho linh thú ăn bằng lệnh của game (mặc định chỉ nhắc, tự làm là tùy chọn)', '📜 Việc đã nhận kèm thưởng · sự kiện đang gặp có mô tả lựa chọn · dị bảo ghi rõ điều kiện', '📈 Kỹ nghệ: bậc, kinh nghiệm còn thiếu · tông môn ghi quốc gia và quy mô · gánh hàng rong ghi lưu động', '🌱 💎 chế độ tân thủ: Phàm Nhân tới Trúc Cơ, mọi lựa chọn có thưởng đều hiện 💎 (tự bật mỗi kiếp)', '⚠️ Canh đồ chỉ báo khi chắc có; món rơi hiếm từ bảng chung thì ghi rõ để khỏi đi uổng công', '🖱 Máy tính: rà chuột vào ⓘ 💎 là hiện giải thích · báo lỗi chi tiết hơn', '⬆ Có bản mới thì hiện ngay trên thanh tiêu đề, chạm là cập nhật'];
  const MOI_BAN_42 = ['Mượt hơn hẳn: chạm là phản hồi ngay, quay lại app không khựng, chế độ nhẹ cho máy yếu', 'Hộp tin có tick từng loại, nút − thu gọn, tin cùng món gộp 1 thẻ', 'Tìm chuẩn hơn ở mọi ô: gõ không dấu, gõ sai 1 chữ, gõ tắt (tlk) vẫn ra', 'Sự kiện hết hạn không báo nữa · ⓘ và 💎 chỉ hiện chỗ đáng lưu ý, không xô lệch game', 'Kinh mạch tính tối đa ~2 giây · Bí cảnh 1 ô tìm, tìm ra Triều Khư', 'Gọn trên 1 màn hình, có ảnh nhân vật và ảnh món · tệp nhẹ còn ~1/3']; 
  const MOI_BAN_411 = ['Tìm thành mục riêng (Tìm đồ → Tìm), ô tìm luôn nằm trên cùng, có icon món', 'Kinh mạch xếp thông minh hơn: không bao giờ kém cách đang xếp, lấp kín ô, tháo đúng món nghịch', 'Báo lỗi gọn 1 dòng, mọi link ra ngoài đều hỏi trước', 'Pháp bảo, Ngự linh thu gọn; linh thú xuất chiến lên đầu', 'Chạm đúp thanh tiêu đề để đưa khung về giữa', 'Mượt hơn trên máy yếu'];
  const MOI_BAN = ['Tự cập nhật nhanh hơn, an toàn hơn (chữ ký cả gói, lỗi tự quay về bản trước)', 'Tìm gọn một chỗ: món, quái, đơn phương, nơi, tông môn, sự kiện', 'Kinh mạch tự xếp tốt nhất, tự loại món nghịch', 'Tab 👓 Bảo vệ mắt, 🐞 Báo lỗi gửi Discord 1 chạm', 'Nhẹ hơn, mượt hơn trên máy yếu'];
  safe(() => { const st = document.createElement('style'); st.textContent = '.htt-hh{display:inline-flex;align-items:center;gap:4px;padding:1px 10px 2px;border-radius:999px;font-weight:700;font-family:Georgia,serif;line-height:1.45;vertical-align:middle;color:#fff;background-size:200% 100%}.htt-hh0{background:#6d6154}.htt-hh1{background-image:linear-gradient(90deg,#3f7d3a,#62a457,#3f7d3a)}.htt-hh2{background-image:linear-gradient(135deg,#1d6470,#2a8c99);box-shadow:0 0 0 1.5px #7fd6df}.htt-hh3{background-image:linear-gradient(135deg,#244c8a,#3a6fc2)}.htt-hh4{background-image:linear-gradient(135deg,#5e2d80,#8a4bb3);box-shadow:0 0 6px 1px rgba(150,80,200,.45)}.htt-hh5{color:#fff4d6;background-image:linear-gradient(110deg,#8a1f19,#c2392d 40%,#e0a83a 50%,#c2392d 60%,#8a1f19);background-size:250% 100%;box-shadow:0 0 0 1.5px #e8b93a}.htt-hh6{color:#5a3a00;background-image:linear-gradient(110deg,#c99525,#e8b93a 35%,#fff1b8 50%,#e8b93a 65%,#b07d16);background-size:250% 100%;box-shadow:0 0 0 1.5px #8a6000,0 0 9px rgba(232,185,58,.65)}.htt-hh-dong.htt-hh1{animation:htt-khi 4s linear infinite}.htt-hh-dong.htt-hh2{animation:htt-vien 2.8s ease-in-out infinite alternate}.htt-hh-dong.htt-hh4{animation:htt-hao 2.6s ease-in-out infinite alternate}.htt-hh-dong.htt-hh5,.htt-hh-dong.htt-hh6{animation:htt-kim 3.2s ease-in-out infinite}.htt-hh-loe{animation:htt-loe 1.1s ease-out 1!important}@keyframes htt-khi{to{background-position:-200% 0}}@keyframes htt-kim{0%{background-position:100% 0}70%,100%{background-position:-150% 0}}@keyframes htt-vien{from{box-shadow:0 0 0 1.5px #7fd6df}to{box-shadow:0 0 0 1.5px #7fd6df,0 0 8px #5cc6d1}}@keyframes htt-hao{from{box-shadow:0 0 3px 0 rgba(150,80,200,.35)}to{box-shadow:0 0 11px 2px rgba(150,80,200,.65)}}@keyframes htt-loe{0%{filter:brightness(2.2)}100%{filter:brightness(1)}}@media (prefers-reduced-motion:reduce){.htt-hh{animation:none!important}}@keyframes htt-rung{0%,100%{transform:translateX(0)}20%{transform:translateX(-2px)}40%{transform:translateX(2px)}60%{transform:translateX(-1px)}}'; document.head.append(st); });
  setTimeout(() => safe(() => kiemBanMoi(false)), 2500);
  setInterval(() => safe(() => { if (!AUTO.choTay || AUTO.on) return; const r = runNow(); if (!r || r.ketThuc) { AUTO.choTay = false; return; } if (r.active || r.tran || r.bienCo || r.realmTrip) return; if (r.truyDuoi) { const sm0 = (typeof r.flags?.mon_phai === 'string' && r.flags.mon_phai) || r.tongMon?.slot; if (!(AUTO.mode === 'tong' && sm0 && r.viTri === sm0)) { const w = 'Chờ hết truy đuổi: đi xa, vào thành hoặc đánh, xong mod tự chạy tiếp' + (AUTO.mode === 'tong' ? ' (hoặc về tới sơn môn)' : '') + '.'; if (AUTO.why !== w) { AUTO.why = w; alog('⏸ ' + w); safe(autoBadge); } return; } } AUTO.choTay = false; autoStart(true); }), 3000);   /* tm3-1845: trước đây còn truy đuổi thì đứng 'Chờ bạn' mãi không báo */   /* 4.6.2 */
  { let n = 0; const tiep = () => safe(() => { if (!CFG.sanDang || AUTO.on) return; const r = runNow(); if (!r || r.ketThuc) return; if (cnBan() || r.realmTrip) { if (++n < 30) setTimeout(tiep, 10000); return; } autoStart(true); toast('🗡 Tự săn chạy tiếp'); }); setTimeout(tiep, 6000); }   /* 4.6.1 */
  setInterval(() => safe(() => { if (!document.hidden && Date.now() - cnLan >= CN_GIO) kiemBanMoi(false); }), 10 * 60 * 1000);
  document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible' && Date.now() - cnLan >= CN_GIO) setTimeout(() => safe(() => kiemBanMoi(false)), 4000); });
  setTimeout(() => safe(() => { const api = cnApi(); const c = api && api.co(); if (!c) return;
    if (c.toi === VER && !c.bao) { api.co({ ...c, bao: true }); CNV.flash = Date.now(); cnDoi(); setTimeout(() => { CNV.flash = 0; cnDoi(); }, 6500); }   // 4.3.3: chỉ nháy ✨ trên thanh tiêu đề
    if (c.ve && !c.baoVe) { api.co({ ...c, baoVe: true }); notify('mod', 've|' + c.ve, '↩ Đã quay về bản ' + c.ve, (c.ly ? 'Lý do: ' + c.ly + '. ' : '') + 'Mod tự quay về bản cũ để game chạy ổn.', { open: ['them', 'gt'], lv: 'do' }); } }), 3000);
  if (!CFG.sl433) { CFG.sl433 = 1; CFG.saoLuu = false; saveCfg(); }   // 4.3.3: tự sao lưu về mặc định tắt
  if (CFG.cnCho && !cnLon(CFG.cnCho.ver, VER)) { delete CFG.cnCho; saveCfg(); }   // đã lên bản đã cài sẵn
  if (CFG.baoBanMoi !== undefined) { delete CFG.baoBanMoi; saveCfg(); }   // 4.1 bỏ nút tắt báo bản mới
/*@HET cap_nhat*/
/*@KHOI them v2*/
  // ───── 4.1 · tiện ích chung: Hé lộ theo kiếp, hỏi chắc, cảnh giới mốc ─────
  const CG_NA = 4;   // chỉ số cảnh giới Nguyên Anh trong game (kernel/realms): Phàm 0 · Luyện Khí 1 · Trúc Cơ 2 · Kết Đan 3 · Nguyên Anh 4 · Hóa Thần 5
  async function hoiChac(tieu, chu) {
    const w = WIN.el; if (w) w.style.display = 'none';
    let ok = null; try { ok = await TT.ui.confirm({ title: tieu, text: chu }); } catch (e) { ok = null; }
    if (ok === null || ok === undefined) ok = window.confirm(tieu + '\n' + chu);
    if (w && WIN.el === w) w.style.display = 'flex'; return !!ok;
  }
  function datHeLo(v, tuTat) {
    CFG.heLo = !!v; CFG.heLoKiep = ''; AUC.sig = ''; saveCfg(); cdChay('map', redrawMap); CTX_RUN = null; DATA_VER++; safe(xoaHL);   // 4.3.1: Hé lộ không vẽ bản đồ, không tự tắt theo kiếp · 4.4: sửa dòng bị chú thích nuốt mất
    if (tuTat) notify('mod', 'helo_tat|' + seedKey(), '🔮 Hé lộ đã tự tắt', 'Kiếp mới bắt đầu. Lên Nguyên Anh để mở lại.', { open: ['them', 'gt'], lv: 'nk' });
  }
  const heLoTheoKiep = () => { if (!CFG.heLo431) { CFG.heLo431 = 1; CFG.heLo = true; CFG.dinhVi = false; CFG.sangMap = false; CFG.heLoKiep = ''; saveCfg(); cdChay('map', redrawMap); CTX_RUN = null; DATA_VER++; } };   // 4.3.1: Hé lộ mặc định bật từ Phàm Nhân, tắt thì mod nhớ
    // dòng nhắc nhỏ đầu mục (không đè game, có ✕ ẩn tới hết kiếp)
  function nhacDau(a, ctx, noi) {
    const cg = safe(() => ctx.run.nhanVat.canhGioi, 0) || 0; const sk = seedKey(); CFG.anNhac = CFG.anNhac || {};
    const dong = (key, chu, nut) => { if (CFG.anNhac[key] === sk) return; const r = el('div', 'display:flex;align-items:center;gap:6px;padding:6px 8px;margin-bottom:4px;border:1px dashed #8a6fb0;border-radius:8px;background:rgba(106,61,138,.06);' + F(13));
      r.append(el('div', 'flex:1;min-width:0', chu)); if (nut) r.append(nut); r.append(btn('✕', () => { CFG.anNhac[key] = sk; saveCfg(); r.remove(); }, 'nut-nho')); a.append(r); };
    if (false) dong('helo_' + noi, '🔮 Bật Hé lộ để thấy thêm ' + (noi === 'db' ? 'dị bảo' : noi === 'bc' ? 'bí cảnh' : 'sự kiện') + ' game giấu', btn('📍 Đi tới', () => { CFG.nhayHeLo = 1; moMucCD(['them', 'gt']); }, 'nut-nho'));
    else if (noi === 'db' && cg < CG_NA) dong('db_na', '💎 Phần lớn dị bảo cần ' + (safe(() => realmName(CG_NA, 0).replace(/ Sơ kỳ$/, ''), 'Nguyên Anh')) + ' · đạo hữu lo đột phá trước nhé', null);
  }
  const moMucCD = (o) => { CFG.nhom = o[0]; CFG.sub = CFG.sub || {}; CFG.sub['g_' + o[0]] = o[1]; saveCfg(); for (const l of [...LIVE]) safe(() => l.open && l.open(o[0], o[1])); };
  // mốc: Trúc Cơ gợi ý Thành thạo · Kết Đan tự chuyển (giữ Tân thủ nếu đã chọn) · Nguyên Anh nhắc Hé lộ (mỗi kiếp 1 lần)
  setInterval(() => safe(() => { if (document.hidden || quiet() || !safe(() => TT && TT.state, null)) return; const r = runNow(); if (!r) return; heLoTheoKiep(); const cg = r.nhanVat?.canhGioi || 0; const sk = seedKey();
    if (cg >= 2 && CFG.cheDo !== 'tt' && !CFG.goiYTT) { CFG.goiYTT = 1; saveCfg(); notify('mod', 'goi_tt', '🌱 Đạo hữu đã lên Trúc Cơ', 'Quen game rồi thì chuyển Thành thạo cho gọn nhé (đổi lại lúc nào cũng được) · Thêm → Cài đặt → Chế độ.', { open: ['them', 'gt'], lv: 'vang' }); }
    if (cg >= 3 && CFG.cheDo !== 'tt' && !CFG.giuTanThu && !CFG.tuTT) { CFG.tuTT = 1; CFG.cheDo = 'tt'; saveCfg(); safe(rebuildAll); notify('mod', 'tu_tt', '🎯 Đã tự chuyển Thành thạo', 'Đạo hữu đã lên Kết Đan nên Mèo ẩn bớt chỉ dẫn cho gọn. Muốn giữ Tân thủ: Thêm → Cài đặt → Chế độ → Về Tân thủ.', { open: ['them', 'gt'], lv: 'vang' }); }
    if (false && CFG.nhacHeLo !== sk) { CFG.nhacHeLo = sk; saveCfg(); notify('mod', 'helo|' + sk, '🔮 Chúc mừng đạo hữu kết Nguyên Anh!', 'Bật Hé lộ để thấy dị bảo, bí cảnh, sự kiện game đang giấu (chỉ kiếp này) · Thêm → Cài đặt → Hé lộ.', { open: ['them', 'gt'], lv: 'vang' }); }
  }), 8000);
    // 💾 nhắc sao lưu đúng lúc: 1 dòng nhỏ, đã sao lưu trong 2 năm game gần đây thì ẩn, tắt được (⚙ Sao lưu kiếp)
  function nhacSaoLuu(key, chu, dieuKien) {
    if (!dieuKien || CFG.nhacSL === false) return null; const nam = safe(() => runNow().nam, 0) || 0; if (CFG.slGanNhat && Math.abs(nam - CFG.slGanNhat) < 2 && CFG.slSeed === seedKey()) return null;
    const r = el('div', 'display:flex;align-items:center;gap:6px;padding:5px 8px;border:1px dashed #b9a98a;border-radius:8px;' + F(13)); r.append(el('div', 'flex:1;min-width:0', '💾 ' + chu));
    r.append(btn('💾 Sao lưu', async () => { const ok = await saoLuu('tay'); if (ok) { CFG.slGanNhat = nam; CFG.slSeed = seedKey(); saveCfg(); r.replaceChildren(el('div', S.sub, '✓ Đã sao lưu kiếp · khôi phục ở Thêm → Cài đặt → Sao lưu kiếp')); } else toast('Chưa sao lưu được.'); }, 'nut-nho')); return r;
  }
    // nhiều mod chạy song song: Game trước → mod khác → Mèo nhường phần tự làm (báo tin, tìm vẫn chạy bình thường)
  const modTuDongKhac = () => safe(() => (window.tuTienMods || []).filter((m) => m && m.id && m.id !== ID && /tr(ợ|o) ?l(ý|y)|auto|t(ự|u) ?(săn|san)|reroll|kinh m(ạ|a)ch/i.test(String(m.name || '') + ' ' + m.id)).map((m) => m.name || m.id), []) || [];
    // mọi link ra ngoài: hỏi trước, tránh bấm nhầm văng khỏi game
  async function moLink(url, ten, them) { if (!(await hoiChac('Mở ' + ten + '?', (them ? them + ' ' : '') + 'Trang sẽ mở ở thẻ mới, game vẫn giữ nguyên.'))) return false; safe(() => window.open(url, '_blank', 'noopener')); return true; }
  /*@HET them*/
/*@KHOI dang_ky v1*/
  return {
    id: ID, name: NAME, version: VER, apiVersion: 1,
    ready(tt, mod) {
      TT = tt; MOD = mod;
      safe(() => { window.__httDiag = (x) => (x === "san" ? { on: AUTO.on, why: AUTO.why, key: AUTO.whyKey, log: AUTO.log.slice(0, 25).map((y) => y.t) } : x === "lk" ? safe(() => lkList(ctxNow()).list.slice(0, 15).map((y) => [y.slot, y.q, y.ti, y.d]), null) : { act: ACT.slice(-40), err: ERR.slice(-10), tat: { ...DISABLED } }); });
      const ui = (mod && mod.ui) || tt.ui;
      safe(() => ui.addPanel({ id: PANEL, title: 'Hộ Đạo', icon: FAB_CAT, mount(host) { render(host); } }));
      safe(mountFab); safe(applyEye);
      // Lần đầu cài (hoặc vừa lên bản mới): tự mở mod ra màn hình để người chơi thấy ngay
      setTimeout(() => safe(() => { const laBan2 = (m) => m && m.id === 'ho_tro_tan_thu' && /^2\./.test(String(m.version || ''));   // 4.3: bản 2.x (bảo vật) khác chức năng → chào vui, không nhắc gỡ
        for (const m of (window.tuTienMods || []).filter(laBan2)) notify('mod', 'ban2|' + m.version, '😼 Ồ, đạo hữu đang giữ bản ' + m.version + ', vũ khí siêu cấp của Mèo Lão Tổ!', 'Khá lắm, hai bản chung sống hòa thuận, cứ thế mà tu nha~ 🐾', { lv: 'vang' });
        const ms = (window.tuTienMods || []).filter((m) => m && m.id && m.id !== ID && !laBan2(m) && /t(â|a)n th(ủ|u)/i.test(String(m.name || '')));
        const khac = (window.tuTienMods || []).filter((m) => m && m.id && m.id !== ID && /tr(ợ|o) ?l(ý|y)|auto|t(ự|u) ?(săn|san)|reroll|kinh m(ạ|a)ch/i.test(String(m.name || '') + ' ' + m.id));
        if (khac.length) notify('mod', 'trung|' + khac.map((m) => m.id).join(','), 'Có mod khác cũng tự động hóa', khac.map((m) => m.name || m.id).join(', ') + ': đừng bật tự săn, roll hay tự xếp kinh mạch ở cả 2 mod cùng lúc để khỏi giành nhau. Chỉ báo một lần.', { open: ['them', 'gt'] });
        if (!ms.length && notiList().some((x) => x.k === 'bancu')) { NOTI = notiList().filter((x) => x.k !== 'bancu'); notiSave(); notiPaint(); }
        if (ms.length) notify('mod', 'bancu', 'Còn bản Hỗ Trợ Tân Thủ cũ đang bật', ms.map((m) => m.name).join(', ') + ': vào Cấu hình → Mods gỡ bản cũ rồi tải lại trang, để khỏi chạy trùng.', { open: ['them', 'hd'] }); }), 4000);
      // 3.0: lần đầu lên bản đại tu thì đưa về mặc định mới (hé lộ, dấu bản đồ tắt)
      if (!CFG.ban3) { CFG.ban3 = 1; CFG.heLo = false; CFG.dinhVi = false; CFG.sangMap = false; CFG.map = { hen: false, canh: false, dibao: false, thu: false }; if (CFG.daChao) CFG.tour = 3; saveCfg(); }
      // Cửa sổ chào chỉ tự mở khi mới cài lần đầu; lên bản mới thì chỉ ghi Nhật ký
      if (!CFG.daChao) setTimeout(() => safe(() => { CFG.daChao = VER; CFG.nhom = 'them'; CFG.sub['g_them'] = 'hd'; saveCfg(); if (!WIN.el) WIN.open(null); }), 2500);
      else if (CFG.daChao !== VER) { CFG.daChao = VER; saveCfg(); feed('Đã lên ' + NAME_FULL + '. Xem Thêm → Hướng dẫn → Có gì mới.'); }
      // nhắc chén trà: chỉ khi mod vừa giúp vượt cửa khó; tối đa 3 lần cả đời, cách ≥ 30 ngày thật, chỉ ghi Nhật ký
      safe(() => tt.on('breakthrough', () => safe(() => { const ctx = ctxNow(); if (!ctx) return; const cg = ctx.run.nhanVat.canhGioi | 0;
        if (cg <= (CFG.traCg | 0)) return; const truoc = CFG.traCg; CFG.traCg = cg; saveCfg(); if (truoc === undefined || cg < 2) return;
        if (CFG.nhacTra === false || CFG.daThamUH || (CFG.traDem | 0) >= 3 || Date.now() - (CFG.traLuc || 0) < 30 * 864e5 || !CFG.dungLT) return;
        CFG.traDem = (CFG.traDem | 0) + 1; CFG.traLuc = Date.now(); saveCfg();
        feed('Đột phá ' + realmName(cg, 0) + ' thành công! Đường tu còn dài, Mèo vẫn đồng hành 🐱 (Thêm → Ủng Hộ có chén trà nếu đạo hữu muốn)'); })));
      safe(() => ui.addSlot('mapLayer', { id: ID + '_map', mount(layer) { LAYER = layer; cdChay('map', redrawMap); return () => { LAYER = null; }; } }));
      safe(() => ui.addSlot('placeInfo', { id: ID + '_noi', mount(host, t2, slot) {   // 1 dòng, không có gì thì không hiện
        const ctx = ctxNow(); if (!ctx) return; const s = slot || ctx.run.viTri;
        const here = buildHen(ctx).filter((e) => e.slot === s && (e.biet || CFG.heLo)).sort((x, y) => x.hen - y.hen); const w = auctionHits(ctx).filter((h) => h.slot === s).sort((x, y) => x.nam - y.nam);
        const bits = []; if (here[0]) bits.push(here[0].ten + ' còn ' + yrs(here[0].hen - ctx.run.nam)); if (w[0]) bits.push('đấu giá năm ' + Math.floor(w[0].nam) + ' có ' + itemName(ctx, w[0].id) + ' 🐾');
        const them = here.length + w.length - bits.length; if (!bits.length) return;
        host.append(el('div', S.sub, '🐱 ' + bits.join(' · ') + (them > 0 ? ' · +' + them : '')));
      } }));
      safe(() => ui.addSlot('npcCard', { id: ID + '_npc', mount(host, t2, npcId) {
        const ctx = ctxNow(); const n = ctx?.run?.npc?.[npcId]; if (!n) return;
        const ri = relInfo(npcId); const slot = ri?.place?.slot; const ty = slot && n.song !== false ? travelY(ctx, slot) : null;
        const lab = (DANH_PHAN.find((d) => d[0] === n.danhPhan) || [0, n.danhPhan || 'chưa quen'])[1];
        host.append(el('div', S.sub, '🐱 ' + lab + ' · hảo cảm ' + Math.round(n.haoCam || 0) + (ty !== null ? ' · cách ' + yrs(ty) : '')));
      } }));
      // ⓘ cạnh lựa chọn sự kiện có kiểm tra (thành / bại): giải thích nhãn thần thức của game; bật Hé lộ thì kèm tỉ lệ thật
      // tỉ lệ thật: tìm lựa chọn gốc trong dữ liệu sự kiện (khớp chữ theo mẫu {biến}), tính bằng checkChance / partialChance của game
      const tiLeThat = EV_API.tiLeThat = (c) => yen(() => { const ev = TT.game.encounterView(); const act0 = TT.game.state.run.active; const def = TT.game.env.content.encounters.get(ev.id); if (!def) return null;
        const goc = []; const seen = new WeakSet(); const walk = (o, d) => { if (!o || typeof o !== 'object' || d > 6 || seen.has(o)) return; seen.add(o); if (o.check && typeof o.text === 'string') goc.push(o); for (const v of Array.isArray(o) ? o : Object.values(o)) walk(v, d + 1); };
        walk(def.choices, 0); walk(def.scenes, 0); const raw = String(c.text || '').replace(/<[^>]*>/g, '').replace(/[\ue000-\uf8ff]/g, '').trim();
        const m = goc.find((g) => new RegExp('^' + g.text.replace(/[.*+?^$()|[\]\\]/g, '\\$&').replace(/\\?\{[^}]*\\?\}/g, '.+')).test(raw)); if (!m) return null;
        const CK = C('kernel/checks'); const ok = CK.checkChance({ ...ctxNow(), enc: act0 }, m.check); const mot = CK.partialChance ? CK.partialChance(ok) : 0; return { ok, mot, bai: Math.max(0, 1 - ok - mot) }; }, null);
      // khớp nút lựa chọn trên màn ↔ lựa chọn trong encounterView theo chữ (bỏ icon, số, dấu); chọn cái trùng nhiều chữ nhất
      const chuOf = (s) => norm(String(s || '').replace(/<[^>]*>/g, ' ').replace(/[\ue000-\uf8ff]/g, ' ')).split(/[^a-z\u00c0-\u1ef9]+/i).filter((w) => w.length > 1);
      const khopLC = (txt, list) => { const a = chuOf(txt); if (!a.length) return null; let best = null, bs = 0;
        for (const x of list) { const b = chuOf(x.text); if (!b.length) continue; let pre = 0; while (pre < a.length && pre < b.length && a[pre] === b[pre]) pre++; const chung = a.filter((w) => b.includes(w)).length; const sc = pre * 2 + chung - Math.abs(a.length - b.length) * 0.3; if (pre >= 1 && sc > bs) { bs = sc; best = x; } }
        return best; };
      const veI = () => { if (document.hidden || CFG.suKienI === false) return; if (!safe(() => TT.state().run?.active, null)) return; const ev = safe(() => TT.game.encounterView(), null); if (!ev || ev.done || !Array.isArray(ev.choices)) return;
        const coCheck = ev.choices.filter((c) => c.available && typeof c.chance === 'string' && c.chance); if (!coCheck.length) return;
        for (const nut of document.querySelectorAll('.lua-chon-nut, .lua-chon-hang')) { if (nut.querySelector('.htt-ec') || (nut.parentElement && nut.parentElement.querySelector(':scope > .htt-ec')) || nut.closest('.htt-win')) continue; const b0 = nut.querySelector('button'); if (!b0) continue;
          const c0 = khopLC(b0.textContent, ev.choices); const c = c0 && coCheck.includes(c0) ? c0 : null; if (!c) continue;
          // 4.2: chỉ lựa chọn đáng lưu ý (bại ≥ 20% hoặc game chỉ cho nhãn vừa sức / khó / phó mặc); ⓘ nằm nổi ở mép phải, không đẩy dòng nào
          const pT = safe(() => tiLeThat(c), null); const soP = parseFloat(String(c.chance).replace(',', '.')); const dangLuuY = pT ? pT.bai >= 0.2 : /%/.test(c.chance) ? soP < 80 : /khó|vừa|phó mặc/i.test(c.chance);
          if (!dangLuuY) continue; const host = nut; if (getComputedStyle(host).position === 'static') host.style.position = 'relative';
          const i0 = el('span', 'position:absolute;right:6px;top:50%;transform:translateY(-50%);display:grid;place-items:center;width:22px;height:22px;cursor:pointer;color:var(--chu-do,#7a1f1a);font:italic 700 12px/1 Georgia,serif;border:1px solid var(--chu-do,#7a1f1a);border-radius:50%;background:var(--giay,#f3ead6);z-index:2', 'i'); i0.className = 'htt-ec';
          i0.onclick = (e) => { e.stopPropagation(); e.preventDefault(); const nv0 = safe(() => TT.game.state.run.nhanVat, null); const tt0 = Math.round(safe(() => fn('character/stats', 'effectiveStat')(nv0, 'than_thuc', TT.game.env.content), 0) || 0);
            const lab = c.chance; let t = '🧠 Thần thức ' + tt0 + ' · ' + (/%/.test(lab) ? 'game báo thành ' + lab : /phó mặc/.test(lab) ? 'dưới 15: game không cho đoán' : 'game báo "' + lab + '" (dễ ≥70% · vừa 40–69% · khó <40%)');
            if (CFG.heLo) { const p = pT || tiLeThat(c); if (p) t = '✅ Thành ' + Math.round(p.ok * 100) + '% · ◐ Một phần ' + Math.round(p.mot * 100) + '% · ❌ Bại ' + Math.round(p.bai * 100) + '%\n' + t; }
            showTip(i0, t); act('xem ⓘ sự kiện'); };
          hoverMo(i0, (e) => i0.onclick(e)); host.append(i0); } };
      // 4.4: dấu / chữ lợi hại cho từng lựa chọn. Dấu nằm NGOÀI nút của game, giữa dòng, vùng chạm 40px; chạm dấu hay dòng chữ không bao giờ chọn
      xoaHL = () => { for (const x of document.querySelectorAll('.htt-eb,.htt-el')) x.remove(); for (const h of document.querySelectorAll('.lua-chon-hang[data-htt]')) { h.removeAttribute('data-htt'); h.removeAttribute('data-htt-co'); h.removeAttribute('data-htt-bo'); h._httGo = 0; } };
      const kieuHL = () => (CFG.heLoKieu === 'dau' ? 'dau' : 'chu');   // 4.4.4: Tự động = Chữ ở mọi máy (PC màn lớn cũng hiện luôn)
      let HL_CHAN = 0;   // mốc chặn click lọt sang nút lựa chọn sau khi chạm dấu / dòng chữ
      document.addEventListener('click', (e) => { if (Date.now() > HL_CHAN) return; const t = e.target; if (!t || !t.closest || t.closest('.htt-eb,.htt-el')) return; if (t.closest('.lua-chon-hang')) { e.stopPropagation(); e.preventDefault(); } }, true);
      const giuCham = (node, mo) => { const chan = (e) => { e.stopPropagation(); HL_CHAN = Date.now() + 600; };
        for (const k of ['pointerdown', 'pointerup', 'mousedown', 'mouseup', 'touchstart']) node.addEventListener(k, chan, { passive: true });
        node.addEventListener('touchend', (e) => { e.stopPropagation(); e.preventDefault(); HL_CHAN = Date.now() + 600; safe(() => mo(e)); }, { passive: false });
        node.addEventListener('click', (e) => { e.stopPropagation(); e.preventDefault(); HL_CHAN = Date.now() + 600; safe(() => mo(e)); }); };
      const gonHL = () => CFG.heLoMuc !== 'du';
      const dongLoc = (pl, p, rui) => { const g = gonHL(); const L = pl.dong.filter((d) => g ? (d[0] !== 'trong' && d[0] !== 'danh' && d[0] !== 'khoa' && !(d[0] === 'hai' && p && p.bai < 0.2 && d[1].replace(/^⚠️ /, '').split(' · ').every((x) => /nếu bại$/.test(x)))) : (d[0] !== 'khoa' && (d[0] !== 'trong' || pl.dong.length === 1)));
        const kho = rui === 'hiem' || rui === 'tu_dia'; if (kho && !L.some((d) => d[0] === 'danhManh')) L.push(['danhManh', '⚔️ ' + RUI_TEN[rui]]); else if (rui === 'unknown' && L.some((d) => d[2] === 'T')) L.push(['danh', '⚔️ ?']);   // 4.4.4: theo đúng mức game chấm trận
        const nB = g ? 0.2 : 0.05; if (p && p.bai >= nB) L.push([p.bai >= 0.3 ? 'hai' : 'danh', 'bại ' + Math.round(p.bai * 100) + '%']); return L; };   // Gọn: thưởng chắc (kể cả "nếu thắng"), hại, khó thắng, bại cao
      const dongChu = (L) => { const f = document.createDocumentFragment(); L.forEach((d, i) => { if (i) f.append(el('span', 'color:#9a8f80', ' · ')); segHL(i ? d[1].replace(/^(💎|🎁|⚔️|⚠️)\s*/, '') : d[1], LC_MAU[d[0]][2], 2, f); }); return f; };   // 4.4.4: 1 icon đầu dòng, tối đa 2 món
      const khoaHang = (h) => { const b = h.querySelector('button'); return b ? String(b.textContent || '').trim().slice(0, 60) : ''; };
      const hangMoi = () => [...document.querySelectorAll('.lua-chon-hang')].filter((h) => { if (h.closest('.htt-win') || h.hasAttribute('data-htt-bo')) return false; if (h.getAttribute('data-htt') !== khoaHang(h)) return true;
        if (h.getAttribute('data-htt-co') === '1' && !h.querySelector(':scope > .htt-el, :scope > .htt-eb')) { h._httGo = (h._httGo || 0) + 1; if (h._httGo >= 2) { h.setAttribute('data-htt-bo', '1'); act('mod khác gỡ dấu hé lộ'); return false; } return true; } return false; });   // 4.4.4: bị gỡ 2 lần thì thôi, không giành
      const QUEN_LUOT = new Set(); CFG.quen = CFG.quen || {};
      const veThuong = () => { if (document.hidden || !CFG.heLo) return; const hangs = hangMoi(); if (!hangs.length) return;
        const act0 = safe(() => TT.state().run?.active, null); if (!act0) return;
        const ev = safe(() => TT.game.encounterView(), null); if (!ev || ev.done || !Array.isArray(ev.choices)) return; const ct = TT.game.env.content; const def = safe(() => ct.encounters.get(ev.id), null); if (!def) return;
        const nhieu = ev.choices.length >= 2; const kieu = kieuHL();
        const defs = choiceDefs(def); const sach = (s) => String(s || '').replace(/<[^>]*>/g, '').replace(/[-]/g, '').trim(); const vars = act0.vars || {}; const cg = safe(() => TT.state().run.nhanVat.canhGioi, 0) || 0;
        const luot = (act0.slot || '') + '|' + Math.floor((safe(() => TT.state().run.nam, 0) || 0) * 120);
        for (const hang of hangs) { const b0 = hang.querySelector('button'); if (!b0) continue; for (const x of hang.querySelectorAll(':scope > .htt-eb, :scope > .htt-el')) x.remove(); hang.setAttribute('data-htt', khoaHang(hang)); hang.setAttribute('data-htt-co', '0'); if (!nhieu) continue;
          const c = khopLC(b0.textContent, ev.choices); if (!c) continue; const d0 = defs.find((x) => x.re.test(sach(c.text)));
          if (!d0 && c.available !== false) continue;
          const pl = phanLoaiLC(ct, d0 ? d0.o : null, vars, cg, c.available); const M = LC_MAU[pl.tier]; const p = c.chance && EV_API.tiLeThat ? safe(() => EV_API.tiLeThat(c), null) : null;
          const rui = c.risk && c.risk.level; const L = dongLoc(pl, p, rui); if (!L.length) continue; /* 4.4.3: không có gì chắc thì không hiện */
          // 4.4.4: "đã quen" — cùng sự kiện, cùng gợi ý gặp quá 3 lần thì thu thành 1 dấu nhỏ (chạm vẫn xem); thưởng lớn / hại / khó thắng luôn hiện đủ
          const quan = L.some((d) => d[0] === 'kc' || d[0] === 'hai' || d[0] === 'danhManh'); const qk = ev.id + '|' + sach(c.text).slice(0, 40) + '|' + L.map((d) => d[1]).join('/').slice(0, 80);
          if (!QUEN_LUOT.has(qk + '|' + luot)) { QUEN_LUOT.add(qk + '|' + luot); CFG.quen[qk] = (CFG.quen[qk] || 0) + 1; const ks = Object.keys(CFG.quen); if (ks.length > 300) for (const k of ks.slice(0, ks.length - 300)) delete CFG.quen[k]; saveCfg(); }
          const thuGon = !quan && CFG.quen[qk] > 3; hang.setAttribute('data-htt-co', '1');
          const mo = (node) => () => { showTip(node, nodeLC(pl, p, rui)); act('xem dấu lựa chọn'); const bx = TIP; if (bx && !safe(() => matchMedia('(hover: hover) and (pointer: fine)').matches, false)) setTimeout(() => { if (TIP === bx) hideTip(); }, 2000); };   // 4.4.4: không chuột: hiện 2 giây rồi tắt
          const kenMod = [...hang.children].some((x) => !x.classList.contains('lua-chon-nut') && !/(^|\s)htt-/.test(String(x.className || '')) && getComputedStyle(x).position === 'absolute');   // 4.4.4: mép phải đã có mod khác → xếp xuống dòng chữ, không đè
          if (kieu === 'chu' || kenMod) {
            const r0 = hang.getBoundingClientRect(); const lech = Math.max(6, Math.round(b0.getBoundingClientRect().left - r0.left + (parseFloat(getComputedStyle(b0).paddingLeft) || 10)));
            const ln = el('div', 'margin:0 8px 5px ' + lech + 'px;padding:1px 0;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;cursor:pointer;font-weight:400;line-height:1.3;color:' + M[2] + ';' + F(12) + (thuGon ? ';opacity:.6' : '')); ln.className = 'htt-el';
            if (thuGon) ln.textContent = ((L[0][1].match(/^(💎|🎁|⚔️|⚠️)/) || ['•'])[0]) + ' …'; else ln.append(dongChu(L));
            giuCham(ln, mo(ln)); hoverMo(ln, mo(ln)); hang.append(ln); continue; }
          if (getComputedStyle(hang).position === 'static') hang.style.position = 'relative';
          const r = hang.getBoundingClientRect(); const rg = document.createRange(); rg.selectNodeContents(b0); const tr = rg.getBoundingClientRect(); const icG = gonHL() && !pl.manh ? (pl.ic.replace(/⚔️/g, '') || '❌') : pl.ic; const chat = tr.right > r.right - 34 * (icG.length > 2 ? 2 : 1) - 14;
          const mk = el('span', 'position:absolute;right:0;top:50%;transform:translateY(-50%);width:40px;height:40px;display:grid;place-items:center;cursor:pointer;z-index:2;-webkit-tap-highlight-color:transparent'); mk.className = 'htt-eb'; mk.title = 'Hé lộ: chạm để xem';
          const ic = chat ? (['💎', '🎁', '⚔️', '⚠️', '○', '⚪'].find((x) => icG.startsWith(x)) || icG) : icG;
          const vis = el('span', (thuGon ? 'opacity:.55;' : '') + 'display:flex;gap:1px;align-items:center;justify-content:center;min-width:' + (chat ? 20 : 24) + 'px;height:' + (chat ? 20 : 24) + 'px;padding:0 3px;border-radius:12px;line-height:1;pointer-events:none;font-size:' + (chat ? 11 : 13) + 'px;background:' + M[0] + ';border:1.5px solid ' + M[1] + (pl.tier === 'kc' ? ';box-shadow:0 0 6px #e8b93a' : ''), ic);
          mk.append(vis); giuCham(mk, mo(mk)); hoverMo(mk, mo(mk)); hang.append(mk); } };
      // dựng ngay khi khung sự kiện vừa hiện (không chờ 800ms để khỏi nhảy chỗ), vẫn giữ vòng 800ms dự phòng
      let HL_RAF = 0; safe(() => new MutationObserver(() => { if (HL_RAF || !CFG.heLo) return; HL_RAF = requestAnimationFrame(() => { HL_RAF = 0; if (document.querySelector('.lua-chon-hang') && hangMoi().length) cdChay('helo', veThuong); }); }).observe(document.body, { childList: true, subtree: true }));
      setInterval(() => { if (TIP && TIP_SRC && !TIP_SRC.isConnected) hideTip(); if (document.hidden || quiet()) return; cdChay('helo', veThuong); }, 800);   // 4.3.1: ⓘ cũ gộp vào dấu lợi hại
      setInterval(() => { if (!document.hidden && !quiet()) ranh(() => safe(kiemSuKienLon)); }, 15000);
      const on = (ev, f) => { try { tt.on(ev, (p) => { try { f(p); } catch (e) { note(e); } }); } catch (e) { if (!/Không có sự kiện|no such event|unknown event/i.test(String((e && e.message) || e))) note(e); } }; /* 4.4.3: game bản cũ chưa có sự kiện nào thì im lặng bỏ qua */
      for (const ev of ['timePass', 'travel', 'worldEvent', 'encounterEnd', 'runStart']) on(ev, scheduleCheck);
      // 3.1.0 · bí cảnh: vào thì sao lưu + nhắc, ra thì tự săn chạy lại nếu đang chờ
      on('realmTripStarted', (p) => { CTX_RUN = null; if (CFG.saoLuu === true) saoLuu('bi_canh'); else toast('💾 Vào bí cảnh: nên sao lưu trước (Thêm → Cài đặt → Sao lưu).'); const v = safe(() => TT.game.realmTripView(), null);
        notify('bc', 'bcv|' + (p && p.slot) + '|' + Math.floor(safe(() => runNow().nam, 0) || 0), 'Đã vào ' + ((v && v.name) || 'bí cảnh'), 'Hạn ' + ((p && p.days) || (v && v.limit) || '?') + ' ngày. Mở mod → Hồng Trần → Bí cảnh xem cách ra, đại cơ duyên, đặc điểm.', { open: ['th', 'bc'], lv: 'vang' }); });
      on('realmTripEnded', (p) => { CTX_RUN = null; const KQ = { exit: 'ra ở cửa', expelled: 'bị đẩy ra', flood: 'nước về, bị cuốn ra', death: 'bỏ mạng', stuck: 'kẹt, chờ kỳ cửa mở sau' };
        feed('Rời bí cảnh: ' + (KQ[p && p.outcome] || (p && p.outcome) || '') + ' sau ' + ((p && p.days) || '?') + ' ngày.');
        if (AUTO.choTrip && p && p.outcome !== 'death' && p.outcome !== 'stuck') { AUTO.choTrip = false; setTimeout(() => safe(() => { if (!AUTO.on && !inTrip()) { alog('🌀 Đã ra khỏi bí cảnh: săn tiếp.'); autoStart(true); } }), 2000); } });
      setInterval(() => { if (!document.hidden && !quiet()) safe(kiemCheGame); }, 700);
      setInterval(() => { if (document.hidden || quiet()) return; safe(kiemSaoLuuDotPha);
        safe(() => { const r = runNow(); if (!r || r.ketThuc) return; const tp = r.realmTrip;
          if (tp) { const vv = safe(() => TT.game.realmTripView(), null); const td = vv && typeof vv.tideDay === 'number' ? vv.tideDay : null; const day = Number(tp.day) || 0;
            if (td !== null && day >= td - 1) notify('bc', 'bctrieu|' + tp.slot + '|' + Math.floor(r.nam), 'Triều Khư: nước sắp dâng', (day < td ? 'Mai nước bắt đầu dâng.' : 'Nước đang dâng.') + ' Lo lên bờ: hết hạn còn ở dưới thì mất bớt đồ hoặc kẹt lại 20 đến 60 năm.', { open: ['th', 'bc'] });
            if ((Number(tp.limit) || 0) - day <= 3) notify('bc', 'bchan|' + tp.slot + '|' + Math.floor(r.nam), 'Bí cảnh sắp hết hạn', 'Còn ' + Math.max(0, tp.limit - day) + ' ngày. Lo đường ra kẻo bị đẩy ra hoặc kẹt.', { open: ['th', 'bc'] }); }
          const cx = ctxNow(); if (!cx || tp) return; const ds = tkList(cx).filter((x) => x.den > r.nam).sort((p, q) => (p.ty ?? 1e9) - (q.ty ?? 1e9)); if (!ds.length) return; const x = ds[0];
          notify('bc', 'tk|' + Math.floor(x.den), x.ten + ' đang mở (' + ds.length + ' cửa)', 'Gần nhất: ' + placeName(cx, x.slot) + (x.ty !== null ? ' (' + diMat(x.ty) + ')' : '') + ' · còn ' + yrs(x.den - r.nam) + ' nữa đóng. Xem hết ở Hồng Trần → Bí cảnh.', { slot: x.slot, het: x.den, lv: 'vang' }); }); }, 10000);
      setTimeout(() => safe(kiemBanGame), 8000);
      on('npcRealmUp', (p) => onPeople('up', p)); on('npcDied', (p) => onPeople('die', p)); on('npcBond', (p) => onPeople('bond', p)); on('npcDuel', (p) => onPeople('duel', p));
      setTimeout(() => cdChay('kiem', runChecks), 1500);
      // Nạp save, sang kiếp mới, quay lại tab: tự nhận và đồng bộ (nhẹ: chỉ so mã kiếp mỗi 3 giây)
      const finger = () => seedKey() + '|' + safe(() => Math.floor(runNow()?.nam), ''); let pollSk = finger(); setInterval(() => { if (document.hidden || quiet()) return; const sk = finger(); if (sk !== pollSk) { pollSk = sk; CTX_RUN = null; scheduleCheck(); } }, 3000);
      /* tm3: nạp tiến trình (đổi kiếp hoặc năm game lùi lại) → quên trạng thái Tự săn / Tông vụ và tin Tự săn của dòng thời gian cũ */
      { let nSeed = seedKey(); let nNam = safe(() => runNow()?.nam, 0) || 0;
        setInterval(() => safe(() => { const s1 = seedKey(); const n1 = safe(() => runNow()?.nam, 0) || 0; const nap = (s1 && nSeed && s1 !== nSeed) || n1 + 0.05 < nNam; nSeed = s1; nNam = n1; if (!nap) return;
          if (AUTO.on) autoStop('Đã nạp tiến trình khác.', true); AUTO.choTay = false; AUTO.choTrip = false; AUTO.why = ''; AUTO.whyKey = null; AUTO.tm = null; AUTO.log = []; AUTO.thuaTD = {}; AUTO.skipEnemy = {}; AUTO.mayTran = null;
          if (CFG.sanDang) { CFG.sanDang = 0; saveCfg(); }
          NOTI = notiList().filter((x) => !(x.loai === 'san' && (x.nam || 0) > n1 + 1e-6)); notiSave(); safe(notiPaint);
          DATA_VER++; safe(autoSync); act('nạp tiến trình: quên trạng thái tự động cũ'); }), 1500); }
      document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible') { imLang(3000); scheduleCheck(); } });
      window.addEventListener('pageshow', () => { imLang(3000); });
      safe(() => mod.log(NAME + ' ' + VER + ' đã nạp (chỉ hỗ trợ, không đổi luật).'));
    },
  };
/*@HET dang_ky*/
  }
  // ════════ KHUNG 4.1 · LÕI BẤT BIẾN ════════
  // Lõi này lo: kiểm bản mới, tải, xác minh chữ ký cả gói, cài, quay về bản trước, cứu hộ khi phần tính năng (HTT_CORE) hỏng.
  // Đọc CLAUDE/QUY-CHUAN.md trước khi sửa. Đổi lõi = phải giữ đọc được nhãn đời 2 và chìa cũ của bản 4.0 (ky trên main.js).
  if (window.__HTT_DANG_CHAY) return;   // đã có một bản Hỗ Trợ Tân Thủ đang chạy: đứng im, không chạy chồng
  window.__HTT_DANG_CHAY = VER_GOC;
  const CN_URL = 'https://raw.githubusercontent.com/anhluanqn1992-star/vktt-mod/main/ho-tro-tan-thu';
  const LSK = 'mod:' + VA_ID + ':';
  const ls = {
    get(k, d) { try { const v = localStorage.getItem(LSK + k); return v == null ? d : JSON.parse(v); } catch (e) { return d; } },
    set(k, v) { try { if (v == null) localStorage.removeItem(LSK + k); else localStorage.setItem(LSK + k, JSON.stringify(v)); } catch (e) { /* đầy bộ nhớ */ } },
  };
  const cnUrl = () => { try { return localStorage.getItem(LSK + 'capnhat:url') || CN_URL; } catch (e) { return CN_URL; } };
  const cnSo = (v) => String(v || '').split('.').map((x) => +x || 0).concat([0, 0, 0]).slice(0, 3).reduce((a, x) => a * 1000 + x, 0);
  const td = (u8) => new TextDecoder().decode(u8);
  const enc = (s) => new TextEncoder().encode(s);
  const vb = (s) => Uint8Array.from(atob(s), (c) => c.charCodeAt(0));
  const b64 = (u8) => { let s = ''; for (let i = 0; i < u8.length; i += 0x8000) s += String.fromCharCode.apply(null, u8.subarray(i, i + 0x8000)); return btoa(s); };

  // ── nhật ký lỗi: chỉ lưu trên máy, tối đa 50 dòng, không gửi đi đâu ──
  const LOI = ls.get('loi', []);
  function ghiLoi(noi, e) {
    try { const L0 = String((e && (e.stack || e.message)) || e || '').split('\n').map((x) => x.trim().replace(/https?:\/\/[^ )]*\/(mods\/[^ )]*|assets\/[^ )]*)/g, '$1')); const modF = L0.findIndex((x, i) => i > 0 && /mods\/ho_tro/.test(x));   // 4.3: rút gọn đường dẫn, giữ dòng của mod
      const m = [...new Set([...L0.slice(0, 3), ...(modF > 2 ? [L0[modF]] : [])])].join(' | ').slice(0, 420) + (() => { try { return window.__HTT_MUC ? ' {' + window.__HTT_MUC() + '}' : ''; } catch (x) { return ''; } })();
      const last = LOI[LOI.length - 1]; if (last && last.m === m && last.n === noi) { last.c = (last.c || 1) + 1; last.t = Date.now(); }
      else LOI.push({ t: Date.now(), n: String(noi || '').slice(0, 40), m, v: VER_GOC }); /* 4.4: ghi bản mod để ẩn lỗi của bản cũ */ while (LOI.length > 50) LOI.shift(); if (!ghiLoi._t) ghiLoi._t = setTimeout(() => { ghiLoi._t = 0; ls.set('loi', LOI); }, 10000); } catch (x) { /* bỏ qua */ }
  }
  window.__HTT_LOI = ghiLoi;
  function baoLoiText(them) {
    const d = new Date(); const ngay = d.getFullYear() + '-' + (d.getMonth() + 1) + '-' + d.getDate() + ' ' + d.getHours() + ':' + String(d.getMinutes()).padStart(2, '0');
    const mods = (() => { try { return (window.tuTienMods || []).map((m) => m.id + '@' + m.version).join(', '); } catch (e) { return '?'; } })();
    const game = (() => { try { return window.tuTien && (tuTien.gameVersion || tuTien.version) || '?'; } catch (e) { return '?'; } })();
    let s = '🐞 Báo lỗi Hỗ Trợ Tân Thủ ' + VER_GOC + ' · game ' + game + ' · ' + ngay + '\nMáy: ' + (() => { const u = navigator.userAgent; const os = /iPhone|iPad/.test(u) ? 'iOS ' + ((u.match(/OS (\d+)/) || [])[1] || '') : /Android/.test(u) ? 'Android ' + ((u.match(/Android (\d+)/) || [])[1] || '') : /Windows/.test(u) ? 'Windows' : /Mac/.test(u) ? 'Mac' : 'Linux'; const br = (u.match(/(Edg|CriOS|Chrome|Firefox|FxiOS)\/(\d+)/) || u.match(/Version\/(\d+).*(Safari)/) || []); return os + ' · ' + (br[1] && /\d/.test(br[1]) ? (br[2] || '') + ' ' + br[1] : (br[1] || '') + ' ' + (br[2] || '')).trim(); })() + '\nMod đang bật: ' + mods + '\n' + (them ? them + '\n' : '');
    // 4.3: chi tiết hơn (KHUNG chỉ đọc môi trường; phần của mod lấy qua window.__HTT_CHITIET, lỗi thì bỏ qua)
    try { const g = [...document.scripts].map((x) => x.src).concat(performance.getEntriesByType('resource').map((x) => x.name)).find((u) => /\/assets\/index-[^/]+\.js/.test(u || '')); s += 'Tệp game: ' + (g ? g.split('/').pop() : '?') + '\n'; } catch (x) { /* bỏ qua */ }
    try { s = s.replace(/\nMáy: ([^\n]*)/, (a, m) => '\nMáy: ' + m + ' · ' + innerWidth + '×' + innerHeight); } catch (x) { /* bỏ qua */ }   // 4.3.3: gọn, gộp khổ màn vào dòng máy
    try { if (window.__HTT_CHITIET) s += window.__HTT_CHITIET() + '\n'; } catch (x) { /* bỏ qua */ }
    const nay = LOI.filter((x) => x.v === VER_GOC); const cu = LOI.length - nay.length; const ds = nay.slice(-5).reverse();   // 4.3.3: tối đa 5 lỗi · 4.4: chỉ lỗi của bản đang dùng
    s += ds.length ? 'Lỗi gần nhất:\n' + ds.map((x) => { const d0 = new Date(x.t); const gio = String(d0.getHours()).padStart(2, '0') + ':' + String(d0.getMinutes()).padStart(2, '0') + ' ' + d0.getDate() + '/' + (d0.getMonth() + 1);   // 4.3.1: 1 dòng gọn, bỏ đường dẫn dài
      const m = String(x.m || '').replace(/\s*\|?\s*at\s+([\w$.<>]+)?\s*\(?(?:https?:\/\/[^)\s]*\/)?(?:assets\/|mods\/[^/\s]+\/)?[^)\s:]+:(\d+):(\d+)\)?/g, (a, f, l, c) => ' ← ' + (f || '?') + '@' + l + ':' + c).replace(/Cannot read properties of (\w+) \(reading '([^']+)'\)/, "$1.$2");
      let gi = ''; try { gi = window.__HTT_GIAI ? window.__HTT_GIAI(x) : ''; } catch (e) { gi = ''; } /* 4.4.2: kèm 1 câu giải thích ngắn */
      return '• ' + gio + (x.c > 1 ? ' ×' + x.c : '') + ' [' + x.n + '] ' + m + (gi ? '\n  → ' + gi.slice(0, 70) : ''); }).join('\n') : 'Chưa ghi nhận lỗi nào.';
    if (cu > 0) s += '\n(' + cu + ' lỗi của bản cũ, đã ẩn)';
    try { const tt = window.__HTT_THAOTAC && window.__HTT_THAOTAC(); if (tt) s += '\nThao tác: ' + tt.split('\n').slice(-5).map((x) => x.replace(/^· \d\d:\d\d:\d\d /, '').slice(0, 38)).join(' · '); } catch (x) { /* bỏ qua */ }   // để cuối: dài quá thì cắt phần này trước
    return s.slice(0, 900);   // 4.3.3: dưới 900 ký tự, không tràn
  }
  async function chep(s) {
    try { await navigator.clipboard.writeText(s); return true; } catch (e) {
      try { const t = document.createElement('textarea'); t.value = s; t.style.cssText = 'position:fixed;opacity:0'; document.body.append(t); t.select(); const ok = document.execCommand('copy'); t.remove(); return ok; } catch (x) { return false; } }
  }

  // ── chìa ký: chìa chính (KHOA_CONG) hoặc chìa đã đổi (lưu sau khi nhận lệnh đổi chìa ký bằng chìa dự phòng KHOA_DP) ──
  const dsKhoa = () => { const r = ls.get('khoa', null); return Array.isArray(r) && r.length ? r : [KHOA_CONG]; };
  const nhapKhoa = (j) => crypto.subtle.importKey('jwk', { kty: j.kty, crv: j.crv, x: j.x, y: j.y, ext: true }, { name: 'ECDSA', namedCurve: 'P-256' }, false, ['verify']);
  async function kyDung(sig, data, ds) {
    if (!sig || !crypto || !crypto.subtle) return false;
    for (const k of ds) { try { if (await crypto.subtle.verify({ name: 'ECDSA', hash: 'SHA-256' }, await nhapKhoa(k), vb(sig), data)) return true; } catch (e) { /* chìa khác */ } }
    return false;
  }
  const sha = async (u8) => b64(new Uint8Array(await crypto.subtle.digest('SHA-256', u8)));
  // Nhãn đời 2 (ky.json): ký cả nhãn; nhãn ghi mã SHA-256 từng tệp → ký nhãn = ký cả gói.
  const nhanBytes = (k) => enc('HTT-GOI|' + JSON.stringify([k.ver, k.ghi || '', k.moi || [], k.khan || '', k.game || [], k.tep || {}, k.cai || [], k.don || [], k.doiKhoa || null]));
  async function kiemNhan(k) {
    if (!k || !k.ver || !(k.doi >= 2) || !k.kyGoi) return { ok: false, ly: 'là kiểu cũ, chưa có chữ ký cả gói' };
    let ds = dsKhoa(); let doi = null;
    if (k.doiKhoa && Array.isArray(k.doiKhoa.moi) && k.doiKhoa.moi.length) {
      if (KHOA_DP && await kyDung(k.doiKhoa.ky, enc('HTT-DOI|' + JSON.stringify(k.doiKhoa.moi)), [KHOA_DP])) { ds = k.doiKhoa.moi; doi = k.doiKhoa.moi; }
      else return { ok: false, ly: 'lệnh đổi chìa không có chữ ký dự phòng của chủ mod' };
    }
    return (await kyDung(k.kyGoi, nhanBytes(k), ds)) ? { ok: true, doi } : { ok: false, ly: 'không có chữ ký chủ mod' };
  }

  // ── giải nén zip (không nén / deflate) ──
  async function cnUnzip(buf) {
    const u8 = new Uint8Array(buf); const dv = new DataView(buf); let e = -1;
    for (let i = u8.length - 22; i >= Math.max(0, u8.length - 66000); i--) if (dv.getUint32(i, true) === 0x06054b50) { e = i; break; }
    if (e < 0) throw new Error('tệp trên mạng không phải gói mod');
    const n = dv.getUint16(e + 10, true); let p = dv.getUint32(e + 16, true); const out = new Map();
    for (let k = 0; k < n; k++) {
      if (dv.getUint32(p, true) !== 0x02014b50) throw new Error('gói mod hỏng');
      const m = dv.getUint16(p + 10, true), cs = dv.getUint32(p + 20, true), fl = dv.getUint16(p + 28, true), xl = dv.getUint16(p + 30, true), cl = dv.getUint16(p + 32, true), lo = dv.getUint32(p + 42, true);
      const name = td(u8.subarray(p + 46, p + 46 + fl)); p += 46 + fl + xl + cl; if (name.endsWith('/')) continue;
      const ds = lo + 30 + dv.getUint16(lo + 26, true) + dv.getUint16(lo + 28, true); const raw = u8.slice(ds, ds + cs); let data;
      if (m === 0) data = raw;
      else if (m === 8 && typeof DecompressionStream === 'function') data = new Uint8Array(await new Response(new Blob([raw]).stream().pipeThrough(new DecompressionStream('deflate-raw'))).arrayBuffer());
      else throw new Error('gói mod nén kiểu máy này không đọc được');
      out.set(name, data);
    }
    return out;
  }
  // đọc ky.json từ đoạn đuôi tệp (tải ~16 KB cuối): ky.json luôn là tệp cuối, không nén
  function nhanTuDuoi(u8, from) {
    const dv = new DataView(u8.buffer, u8.byteOffset, u8.byteLength); let e = -1;
    for (let i = u8.length - 22; i >= 0; i--) if (dv.getUint32(i, true) === 0x06054b50) { e = i; break; }
    if (e < 0) return null;
    const n = dv.getUint16(e + 10, true); let p = dv.getUint32(e + 16, true) - from; if (p < 0) return null;
    for (let k = 0; k < n && p + 46 <= u8.length; k++) {
      if (dv.getUint32(p, true) !== 0x02014b50) return null;
      const m = dv.getUint16(p + 10, true), cs = dv.getUint32(p + 20, true), fl = dv.getUint16(p + 28, true), xl = dv.getUint16(p + 30, true), cl = dv.getUint16(p + 32, true), lo = dv.getUint32(p + 42, true) - from;
      const name = td(u8.subarray(p + 46, p + 46 + fl)); p += 46 + fl + xl + cl;
      if (name !== 'ky.json') continue; if (m !== 0 || lo < 0) return null;
      const ds = lo + 30 + dv.getUint16(lo + 26, true) + dv.getUint16(lo + 28, true); if (ds + cs > u8.length) return null;
      try { return JSON.parse(td(u8.subarray(ds, ds + cs))); } catch (x) { return null; }
    }
    return null;
  }
  const cnFetch = (opt) => fetch(cnUrl() + (cnUrl().includes('?') ? '&' : '?') + 't=' + Date.now(), Object.assign({ cache: 'no-store' }, opt || {}));
  // Kiểm nhẹ: chỉ đọc nhãn (vài KB). Trả nhãn đã xác minh chữ ký, hoặc ném lỗi dễ hiểu.
  async function kiem() {
    let k = null;
    try {
      const h = await cnFetch({ method: 'HEAD' }); const len = +h.headers.get('content-length');
      if (h.ok && len > 22) { const from = Math.max(0, len - 16384); const r = await cnFetch({ headers: { Range: 'bytes=' + from + '-' + (len - 1) } });
        if (r.status === 206) k = nhanTuDuoi(new Uint8Array(await r.arrayBuffer()), from);
        else if (r.ok) { const f = await cnUnzip(await r.arrayBuffer()); const kf = f.get('ky.json'); if (kf) k = JSON.parse(td(kf)); } }
    } catch (e) { k = null; }
    if (!k) { const g = await tai(); return g.nhan; }   // không đọc nhẹ được → tải cả gói
    const v = await kiemNhan(k); if (!v.ok) throw new Error('Gói trên mạng ' + v.ly + ', mod bỏ qua');
    return k;
  }
  // Tải cả gói + xác minh: chữ ký nhãn, mã từng tệp, code đọc được.
  async function tai() {
    const r = await cnFetch(); if (!r.ok) throw new Error('máy chủ trả lỗi ' + r.status);
    const files = await cnUnzip(await r.arrayBuffer()); const kf = files.get('ky.json'); const js = files.get('main.js');
    if (!kf || !js) throw new Error('Tệp trên GitHub chưa phải bản mới. Nếu vừa tải lên, chờ 5 phút rồi thử lại');
    let k; try { k = JSON.parse(td(kf)); } catch (e) { throw new Error('nhãn gói hỏng'); }
    const v = await kiemNhan(k); if (!v.ok) throw new Error('Gói trên mạng ' + v.ly + ', mod bỏ qua');
    const cai = (k.cai && k.cai.length ? k.cai : ['main.js', 'mod.yaml']);
    for (const name of cai) { const f = files.get(name); if (!f || !k.tep || (await sha(f)) !== k.tep[name]) throw new Error('Gói trên mạng bị sửa (' + name + ' sai mã), mod bỏ qua'); }
    try { new Function(td(js)); } catch (e) { throw new Error('Bản mới bị lỗi code, giữ bản cũ'); }   // chỉ dịch thử, không chạy
    return { nhan: k, files, cai, doiKhoa: v.doi };
  }

  // ── cài vào kho mod của game (IndexedDB tu-tien-mods/mods), giữ 1 bản trước để quay về ──
  const moDb = (name, ver, up) => new Promise((ok, no) => { const rq = ver ? indexedDB.open(name, ver) : indexedDB.open(name); let moi = false;
    rq.onupgradeneeded = () => { if (up) up(rq.result); else { moi = true; try { rq.transaction.abort(); } catch (e) { /* không tạo kho */ } } };
    rq.onsuccess = () => { const db = rq.result; if (moi) { db.close(); no(new Error('chưa thấy kho mod của game')); } else ok(db); };
    rq.onerror = () => no(new Error('không mở được kho ' + name)); });
  const cnKho = async () => { const db = await moDb('tu-tien-mods'); if (!db.objectStoreNames.contains('mods')) { db.close(); throw new Error('chưa thấy kho mod của game'); } return db; };
  const cnRieng = () => moDb('htt-cap-nhat', 1, (db) => db.createObjectStore('ban'));
  const cnTx = (db, store, mode, f) => new Promise((ok, no) => { const tx = db.transaction(store, mode); const r = f(tx.objectStore(store)); tx.oncomplete = () => ok(r && r.result); tx.onerror = () => no(tx.error || new Error('lỗi ghi')); tx.onabort = () => no(tx.error || new Error('lỗi ghi')); });
  const cnBao = () => { try { navigator.serviceWorker?.controller?.postMessage({ type: 'mod-changed', id: VA_ID }); } catch (e) { /* bỏ qua */ } };
  async function cai(goi) {
    if (!goi || !goi.nhan || !goi.files) throw new Error('gói không có chữ ký chủ mod, không cài');
    if (cnSo(goi.nhan.ver) <= cnSo(VER_GOC)) throw new Error('bản trên mạng không mới hơn bản đang dùng');
    const kho = await cnKho(); try {
      const cu = await cnTx(kho, 'mods', 'readonly', (s) => s.get(VA_ID)); if (!cu) throw new Error('mod không nằm trong kho mod của game (cài bằng tệp hoặc link mới tự cập nhật được)');
      const rieng = await cnRieng(); try { await cnTx(rieng, 'ban', 'readwrite', (s) => s.put(cu, 'cu')); } finally { rieng.close(); }
      const files = {}; for (const name of goi.cai) files[name] = goi.files.get(name).slice().buffer;
      const yaml = goi.files.get('mod.yaml') ? td(goi.files.get('mod.yaml')) : ''; const ten = (yaml.match(/^name:\s*(.+)$/m) || [])[1];
      const rec = Object.assign({}, cu, { id: VA_ID, name: (ten || 'Hỗ Trợ Tân Thủ ' + goi.nhan.ver).trim(), version: goi.nhan.ver, files, updatedAt: Date.now() });
      if (!rec.url) Object.assign(rec, { url: cnUrl(), source: 'url', label: 'ho-tro-tan-thu' });
      await cnTx(kho, 'mods', 'readwrite', (s) => s.put(rec));
    } finally { kho.close(); }
    if (goi.doiKhoa) ls.set('khoa', goi.doiKhoa);
    cnBao(); ls.set('capnhat', { tu: VER_GOC, toi: goi.nhan.ver, t: Date.now(), ok: false, lan: 0, don: goi.nhan.don || [], moi: goi.nhan.moi || [], ghi: goi.nhan.ghi || '' });
    return true;
  }
  async function ve(lyDo) {
    const rieng = await cnRieng(); let cu; try { cu = await cnTx(rieng, 'ban', 'readonly', (s) => s.get('cu')); } finally { rieng.close(); }
    if (!cu) throw new Error('chưa có bản trước để quay về');
    const kho = await cnKho(); try { await cnTx(kho, 'mods', 'readwrite', (s) => s.put(Object.assign({}, cu, { updatedAt: Date.now() }))); } finally { kho.close(); }
    cnBao(); ls.set('capnhat', { ve: cu.version, tu: VER_GOC, t: Date.now(), ly: lyDo || '' }); return cu.version;
  }
  const banCu = async () => { try { const r = await cnRieng(); try { const cu = await cnTx(r, 'ban', 'readonly', (s) => s.get('cu')); return cu ? cu.version : null; } finally { r.close(); } } catch (e) { return null; } };

  // ── dọn đồ cũ: dữ liệu vá 3.x, mod vá còn sót (id ho_tro_tan_thu_hd_va) ──
  const VA_MOD = 'ho_tro_tan_thu_hd_va';
  function goModVa() { return new Promise((xong) => { let da = false; const fin = (v) => { if (!da) { da = true; xong(v); } };
    try { const s = JSON.parse(localStorage.getItem('tu-tien:mods') || 'null'); if (s && typeof s === 'object') { s.enabled = s.enabled || {}; delete s.enabled[VA_MOD]; if (s.options) delete s.options[VA_MOD]; s.order = (s.order || []).filter((x) => x !== VA_MOD); localStorage.setItem('tu-tien:mods', JSON.stringify(s)); } } catch (e) { /* bỏ qua */ }
    moDb('tu-tien-mods').then((db) => { if (!db.objectStoreNames.contains('mods')) { db.close(); return fin('khong'); }
      const tx = db.transaction('mods', 'readwrite'); const st = tx.objectStore('mods'); const g = st.get(VA_MOD);
      g.onsuccess = () => { if (g.result) { st.delete(VA_MOD); tx.oncomplete = () => { db.close(); try { navigator.serviceWorker?.controller?.postMessage({ type: 'mod-changed', id: VA_MOD }); } catch (e) { /* bỏ qua */ } fin('go'); }; } else { tx.oncomplete = () => { db.close(); fin('khong'); }; } };
      tx.onerror = () => { db.close(); fin('tat'); }; }, () => fin('khong'));
    setTimeout(() => fin('tat'), 4000); }); }
  function donDep() {
    try { if (ls.get('don41', 0)) return; ['va', 'desau'].forEach((k) => ls.set(k, null)); window.__HTT_VA = []; goModVa().then((c) => { if (c === 'go') ls.set('daGoVa', 1); }); ls.set('don41', 1); } catch (e) { ghiLoi('dọn', e); }
  }
  function donTheoNhan(ds) { for (const k of ds || []) { try { if (typeof k === 'string' && k.startsWith(LSK)) localStorage.removeItem(k); else if (typeof k === 'string' && !k.includes(':')) ls.set(k, null); } catch (e) { /* bỏ qua */ } } }

  // ── cứu hộ: phần tính năng hỏng hẳn thì vẫn còn nút mèo đỏ nhỏ: Chép báo lỗi · Về bản trước · Cập nhật ──
  function cuuHo(lyDo) {
    try {
      if (document.getElementById('htt-cuu-ho')) return;
      const b = document.createElement('button'); b.id = 'htt-cuu-ho'; b.type = 'button'; b.textContent = '🐱!';
      b.title = 'Hỗ Trợ Tân Thủ gặp lỗi';
      b.style.cssText = 'position:fixed;right:14px;bottom:90px;z-index:2147483000;width:52px;height:52px;border-radius:50%;border:2px solid #fff;background:#7a1f1a;color:#fff;font:700 18px/1 sans-serif;box-shadow:0 2px 8px rgba(0,0,0,.35);cursor:pointer';
      const hop = document.createElement('div');
      hop.style.cssText = 'position:fixed;right:14px;bottom:150px;z-index:2147483000;max-width:300px;padding:12px;background:#f3ead6;color:#2b2b2b;border:2px solid #7a1f1a;border-radius:10px;font:14px/1.45 sans-serif;box-shadow:0 4px 14px rgba(0,0,0,.3);display:none';
      const nut = (t, f) => { const x = document.createElement('button'); x.type = 'button'; x.textContent = t; x.style.cssText = 'display:block;width:100%;margin-top:6px;min-height:40px;border:1px solid #7a1f1a;border-radius:6px;background:#fff8ec;color:#7a1f1a;font:600 14px sans-serif;cursor:pointer'; x.onclick = f; return x; };
      const tin = document.createElement('div'); tin.textContent = 'Hỗ Trợ Tân Thủ ' + VER_GOC + ' gặp lỗi khi chạy: ' + String(lyDo || '').slice(0, 120) + '. Game vẫn chơi bình thường.';
      const kq = document.createElement('div'); kq.style.cssText = 'margin-top:6px;color:#7a1f1a;font-size:13px';
      hop.append(tin,
        nut('📋 Chép báo lỗi', async () => { kq.textContent = (await chep(baoLoiText('Cứu hộ: ' + lyDo))) ? 'Đã chép. Dán vào Discord hoặc FB của group.' : 'Không chép được.'; }),
        nut('↩ Về bản trước', async () => { try { const v = await ve('cứu hộ'); kq.textContent = 'Đã về bản ' + v + '. Đang tải lại…'; setTimeout(() => location.reload(), 600); } catch (e) { kq.textContent = String(e.message || e); } }),
        nut('🔄 Cập nhật bản mới', async () => { kq.textContent = 'Đang kiểm…'; try { const g = await tai(); if (cnSo(g.nhan.ver) <= cnSo(VER_GOC)) { kq.textContent = 'Chưa có bản mới hơn ' + VER_GOC + '.'; return; } kq.textContent = 'Đang cài ' + g.nhan.ver + '…'; await cai(g); setTimeout(() => location.reload(), 600); } catch (e) { kq.textContent = String(e.message || e); } }),
        nut('Đóng', () => { hop.style.display = 'none'; }), kq);
      b.onclick = () => { hop.style.display = hop.style.display === 'none' ? 'block' : 'none'; };
      (document.body || document.documentElement).append(hop, b);
    } catch (e) { /* tới đây thì đành chịu */ }
  }

  window.__HTT_CN = { ver: VER_GOC, url: cnUrl, so: cnSo, kiem, tai, cai, ve, banCu, co: (o) => (o === undefined ? ls.get('capnhat', null) : ls.set('capnhat', o)), loi: () => LOI.filter((x) => x.v === VER_GOC), loiCu: () => LOI.filter((x) => x.v !== VER_GOC).length, xoaLoi: () => { LOI.length = 0; ls.set('loi', []); }, baoLoi: baoLoiText, chep, ghiLoi };

  // ── khởi động ──
  donDep();
  const co = ls.get('capnhat', null);
  const moiCai = !!(co && co.toi === VER_GOC && co.ok === false);
  if (moiCai) { co.lan = (co.lan || 0) + 1; ls.set('capnhat', co); }
  // vừa cài bản này mà 2 lần mở game trước đều không khởi động xong → tự về bản trước
  if (moiCai && co.lan > 2) { ve('bản ' + VER_GOC + ' khởi động không xong').then(() => setTimeout(() => location.reload(), 300), () => cuuHo('khởi động không xong')); return; }
  const xongKhoiDong = () => { if (!moiCai) return; setTimeout(() => { const c = ls.get('capnhat', null); if (c && c.toi === VER_GOC && c.ok === false) { donTheoNhan(c.don); ls.set('capnhat', Object.assign(c, { ok: true, xong: Date.now() })); } }, 15000); };
  window.addEventListener('error', (ev) => { try { const s = String(ev && (ev.error && ev.error.stack || ev.message) || ''); if (/HTT|Hỗ Trợ|ho_tro|htt-/i.test(s)) ghiLoi('trang', ev.error || ev.message); } catch (e) { /* bỏ qua */ } });
  (window.tuTienMods || (window.tuTienMods = [])).push({
    id: VA_ID, name: 'Hỗ Trợ Tân Thủ', version: VER_GOC, apiVersion: 1,
    ready(tt, mod) {
      let r;
      try { const m = HTT_CORE({ goc: VER_GOC }); r = m.ready(tt, mod); xongKhoiDong(); }
      catch (e) {
        ghiLoi('khởi động', e);
        if (moiCai) { ve('bản ' + VER_GOC + ' lỗi khi khởi động').then(() => setTimeout(() => location.reload(), 300), () => cuuHo(e && e.message || e)); return; }
        cuuHo(e && e.message || e);
      }
      return r;
    },
  });
})();
/*@CAP_NHAT v1 · Kiểm bản mới từ GitHub. Khối này do tools/phat_hanh.py chép từ shared/cap-nhat.js: sửa ở shared/ rồi chạy lại tool, đừng sửa tay trong main.js.*/
;(function (ID, VER, TEN) {
  'use strict';
  // Mỗi mod mang một bản khối này. Các bản cùng ghi danh vào window.__VKCN; sau vài giây, bản có số SNV cao nhất
  // đứng ra kiểm một lần cho mọi mod (đọc versions.json trên GitHub) và hiện MỘT thẻ báo chung.
  // Không tự cài âm thầm: chỉ cài khi người chơi bấm "Cập nhật". Tắt kiểm: màn Mods → mod → "Kiểm bản mới từ GitHub".
  const SNV = 1;
  const REPO = 'JimmyHuy-Network/van-kiep-tu-tien-mods';
  const NHANH = 'main';
  const R = window.__VKCN || (window.__VKCN = { mods: {}, impl: {} });
  R.mods[ID] = { ver: VER, ten: TEN };
  if (!R.impl[SNV]) R.impl[SNV] = taoBo;
  if (!R.hen) R.hen = setTimeout(() => { try { const v = Math.max(...Object.keys(R.impl).map(Number)); R.bo = R.impl[v](); } catch (e) { console.warn('[cap-nhat]', e); } }, 8000);

  function taoBo() {
    const RAW = 'https://raw.githubusercontent.com/' + REPO + '/' + NHANH + '/';
    const TRANG = 'https://github.com/' + REPO;
    const LS_CFG = 'vkcn:cfg', LS_LAN = 'vkcn:lan', LS_DESAU = 'vkcn:desau';
    const doc = (k, d) => { try { const v = JSON.parse(localStorage.getItem(k) || 'null'); return v == null ? d : v; } catch (e) { return d; } };
    const ghi = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) { /* bỏ qua */ } };
    const cfg = () => Object.assign({ gio: 6 }, doc(LS_CFG, {}));
    // Công tắc của từng mod nằm ở tùy chọn mod trong màn Mods (mod.yaml → options.kiem_ban_moi), game lưu ở 'tu-tien:mods'.
    const batCho = (id) => { const o = (doc('tu-tien:mods', {}).options || {})[id] || {}; return o.kiem_ban_moi !== false; };
    // So số bản theo từng cụm số: 4.6.3-tm3-2145 → [4,6,3,3,2145]; 0.10.0 > 0.9.0.
    const so = (v) => (String(v || '').match(/\d+/g) || []).map(Number);
    const hon = (a, b) => { const x = so(a), y = so(b); for (let i = 0; i < Math.max(x.length, y.length); i++) { const d = (x[i] || 0) - (y[i] || 0); if (d) return d > 0; } return false; };
    let DS = null; // versions.json lần đọc gần nhất

    async function docDs() {
      const r = await fetch(RAW + 'versions.json?t=' + Date.now(), { cache: 'no-store' });
      if (!r.ok) throw new Error('GitHub trả HTTP ' + r.status);
      DS = await r.json();
      return DS;
    }

    async function kiem(tay) {
      ghi(LS_LAN, Date.now());
      let ds;
      try { ds = await docDs(); } catch (e) { if (tay) the([], 'Không đọc được danh sách bản mới: ' + (e.message || e)); return []; }
      const desau = doc(LS_DESAU, {});
      const moi = [];
      for (const [id, m] of Object.entries(R.mods)) {
        const xa = ds.mods && ds.mods[id];
        if (!xa || !hon(xa.version, m.ver)) continue;
        if (!tay && (!batCho(id) || desau[id] === xa.version)) continue;
        moi.push({ id, cu: m.ver, ten: xa.ten || m.ten, xa });
      }
      if (moi.length || tay) the(moi, moi.length ? '' : 'Các mod đều đang ở bản mới nhất.');
      return moi;
    }

    // ── kho mod của game: IndexedDB 'tu-tien-mods', bảng 'mods' (khóa id). Không tạo kho nếu chưa có. ──
    const moKho = (ten, ban, nangCap) => new Promise((ok, no) => {
      const rq = ban ? indexedDB.open(ten, ban) : indexedDB.open(ten);
      let moiTao = false;
      rq.onupgradeneeded = () => { if (nangCap) nangCap(rq.result); else { moiTao = true; try { rq.transaction.abort(); } catch (e) { /* bỏ qua */ } } };
      rq.onsuccess = () => { if (moiTao) { rq.result.close(); no(new Error('chưa có kho ' + ten)); } else ok(rq.result); };
      rq.onerror = () => no(rq.error || new Error('không mở được kho ' + ten));
    });
    const lam = (db, bang, che, f) => new Promise((ok, no) => {
      const tx = db.transaction(bang, che); let kq; const q = f(tx.objectStore(bang));
      if (q) q.onsuccess = () => { kq = q.result; };
      tx.oncomplete = () => ok(kq); tx.onerror = () => no(tx.error); tx.onabort = () => no(tx.error || new Error('giao dịch bị hủy'));
    });
    const khoGame = async () => { const db = await moKho('tu-tien-mods'); if (!db.objectStoreNames.contains('mods')) { db.close(); throw new Error('chưa có kho mod của game'); } return db; };
    const khoRieng = () => moKho('vkcn', 1, (db) => db.createObjectStore('truoc', { keyPath: 'id' }));
    const hex = (buf) => [...new Uint8Array(buf)].map((b) => b.toString(16).padStart(2, '0')).join('');

    async function capNhat(id) {
      const ds = DS || await docDs();
      const xa = ds.mods && ds.mods[id];
      if (!xa) throw new Error('không thấy ' + id + ' trong versions.json');
      const kho = await khoGame();
      let cu;
      try { cu = await lam(kho, 'mods', 'readonly', (s) => s.get(id)); } finally { kho.close(); }
      if (!cu) throw new Error('Mod này không nằm trong kho mod của game (chạy từ thư mục app hoặc userscript). Tải zip ở GitHub rồi thay tay.');
      // Tải từng file của bản mới, đối chiếu sha256 với versions.json (GitHub giữ bộ nhớ đệm ~5 phút: lệch thì thử lại sau).
      const files = {};
      for (const [duong, sha] of Object.entries(xa.files || {})) {
        const r = await fetch(RAW + 'mods/' + id + '/' + duong + '?t=' + Date.now(), { cache: 'no-store' });
        if (!r.ok) throw new Error('Tải ' + duong + ' lỗi HTTP ' + r.status);
        const buf = await r.arrayBuffer();
        if (hex(await crypto.subtle.digest('SHA-256', buf)) !== sha) throw new Error('GitHub chưa đồng bộ xong ' + duong + ' (bộ nhớ đệm vài phút). Thử lại sau ít phút.');
        files[duong] = buf;
      }
      if (!files['main.js'] || !files['mod.yaml']) throw new Error('bản mới thiếu main.js hoặc mod.yaml');
      const yaml = new TextDecoder().decode(files['mod.yaml']);
      if (!new RegExp('^id:\\s*' + id + '\\s*$', 'm').test(yaml)) throw new Error('mod.yaml bản mới không đúng id ' + id);
      if (((yaml.match(/^version:\s*(.+?)\s*$/m) || [])[1] || '').replace(/^["']|["']$/g, '') !== xa.version) throw new Error('mod.yaml bản mới không khớp số bản ' + xa.version);
      try { new Function(new TextDecoder().decode(files['main.js'])); } // chỉ dịch thử, không chạy
      catch (e) { if (e instanceof SyntaxError) throw new Error('Bản mới lỗi cú pháp, giữ bản cũ: ' + e.message); }
      // Giữ bản đang cài để quay về được.
      const rieng = await khoRieng();
      try { await lam(rieng, 'truoc', 'readwrite', (s) => s.put(Object.assign({}, cu, { truocKhi: xa.version, luuLuc: Date.now() }))); } finally { rieng.close(); }
      // Ghi bản mới như game cài từ link: file chữ lưu ArrayBuffer; nguồn 'url' trỏ zip cố định để nút "Kiểm bản mới" của game cũng dùng được.
      const url = RAW + (xa.zip || ('dist/' + id + '.zip'));
      const ten = ((yaml.match(/^name:\s*(.+?)\s*$/m) || [])[1] || cu.name || id).replace(/^["']|["']$/g, '');
      const moi = Object.assign({}, cu, { name: ten, version: xa.version, files, source: 'url', url, label: url, updatedAt: Date.now() });
      const kho2 = await khoGame();
      try { await lam(kho2, 'mods', 'readwrite', (s) => s.put(moi)); } finally { kho2.close(); }
      try { navigator.serviceWorker && navigator.serviceWorker.controller && navigator.serviceWorker.controller.postMessage({ type: 'mod-changed', id }); } catch (e) { /* bỏ qua */ }
      return xa.version;
    }

    async function quayVe(id) {
      const rieng = await khoRieng();
      let cu;
      try { cu = await lam(rieng, 'truoc', 'readonly', (s) => s.get(id)); } finally { rieng.close(); }
      if (!cu) throw new Error('chưa có bản trước của ' + id);
      const rec = Object.assign({}, cu, { updatedAt: Date.now() }); delete rec.truocKhi; delete rec.luuLuc;
      const kho = await khoGame();
      try { await lam(kho, 'mods', 'readwrite', (s) => s.put(rec)); } finally { kho.close(); }
      try { navigator.serviceWorker && navigator.serviceWorker.controller && navigator.serviceWorker.controller.postMessage({ type: 'mod-changed', id }); } catch (e) { /* bỏ qua */ }
      return rec.version;
    }

    // ── thẻ báo (góc dưới trái) ──
    function el(tag, css, text) { const e = document.createElement(tag); if (css) e.style.cssText = css; if (text != null) e.textContent = text; return e; }
    function nut(chu, f, chinh) {
      const b = el('button', 'margin:4px 6px 0 0;padding:4px 10px;border-radius:6px;cursor:pointer;font-size:13px;border:1px solid ' + (chinh ? '#7a1f1a;background:#a8322a;color:#fff;font-weight:700' : '#8a7a5a;background:#f6efe0;color:#3a2e1e'), chu);
      b.onclick = f; return b;
    }
    function the(moi, thongBao) {
      const cu = document.getElementById('vkcn-the'); if (cu) cu.remove();
      const hop = el('div', 'position:fixed;left:12px;bottom:12px;z-index:2147483000;max-width:360px;background:#fbf6ea;color:#2b2418;border:1px solid #8a7a5a;border-radius:10px;box-shadow:0 4px 18px rgba(0,0,0,.35);padding:10px 12px;font:13px/1.45 system-ui,sans-serif');
      hop.id = 'vkcn-the';
      hop.append(el('div', 'font-weight:700;margin-bottom:4px', moi.length ? '🔔 Có bản mod mới' : '🔔 Kiểm bản mod'));
      if (thongBao) hop.append(el('div', '', thongBao));
      for (const m of moi) {
        const dong = el('div', 'border-top:1px dashed #c8b98f;margin-top:6px;padding-top:6px');
        dong.append(el('div', 'font-weight:600', m.ten + ': ' + m.cu + ' → ' + m.xa.version));
        if (m.xa.ghiChu) dong.append(el('div', 'opacity:.85;white-space:pre-line', String(m.xa.ghiChu).slice(0, 400)));
        const kq = el('div', 'margin-top:2px;color:#7a1f1a');
        dong.append(
          nut('⬇ Cập nhật', async (ev) => {
            ev.target.disabled = true; kq.textContent = 'Đang tải…';
            try {
              const v = await capNhat(m.id);
              kq.textContent = 'Đã cài ' + v + '. Tải lại trang (F5) để chạy bản mới.';
              kq.append(' ', nut('Tải lại ngay', () => location.reload(), true));
            } catch (e) { kq.textContent = String((e && e.message) || e); ev.target.disabled = false; }
          }, true),
          nut('Để sau', () => { const d = doc(LS_DESAU, {}); d[m.id] = m.xa.version; ghi(LS_DESAU, d); dong.remove(); if (!hop.querySelector('button[data-c]')) hop.remove(); }),
          kq);
        dong.querySelector('button').dataset.c = '1';
        hop.append(dong);
      }
      const chan = el('div', 'margin-top:8px;font-size:12px;opacity:.8');
      const a = el('a', 'color:#7a4a1a', 'Xem trên GitHub'); a.href = TRANG + '/releases'; a.target = '_blank'; a.rel = 'noopener noreferrer';
      chan.append(a, el('span', '', ' · Tắt kiểm: màn Mods → mod → "Kiểm bản mới từ GitHub".'));
      hop.append(chan, nut('Đóng', () => hop.remove()));
      (document.body || document.documentElement).append(hop);
    }

    // ── lịch kiểm: lúc mở game (nếu đã quá N giờ từ lần trước), rồi mỗi 30 phút xem đã tới hạn chưa ──
    const toiHan = () => Date.now() - (Number(doc(LS_LAN, 0)) || 0) >= cfg().gio * 3600e3;
    const coModBat = () => Object.keys(R.mods).some(batCho);
    const thu = () => { if (coModBat() && toiHan()) kiem(false).catch((e) => console.warn('[cap-nhat]', e)); };
    thu();
    setInterval(thu, 30 * 60e3);
    document.addEventListener('visibilitychange', () => { if (!document.hidden) thu(); });
    const api = { kiem: () => kiem(true), capNhat, quayVe, cfg: (o) => (o ? ghi(LS_CFG, Object.assign(cfg(), o)) : cfg()), mods: R.mods };
    Object.assign(R, api);
    return api;
  }
})("ho_tro_tan_thu_tm", "4.6.3-tm4-1315", "Hỗ Trợ Tân Thủ (Tông vụ)");
/*@HET CAP_NHAT*/
