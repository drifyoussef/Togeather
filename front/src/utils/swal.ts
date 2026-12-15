import Swal from "sweetalert2";

// SweetAlert2 aux couleurs du thème (voir styles/theme.css)
const ThemedSwal = Swal.mixin({
  confirmButtonColor: "#4F46E5",
  cancelButtonColor: "#FFFFFF",
  reverseButtons: true,
});

export default ThemedSwal;
