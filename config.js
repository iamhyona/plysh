/* PLYSH 설정값 한 곳. 서버 주소·소유자 표시만 둔다. 비밀번호·키·토큰·개인 연락처는 절대 쓰지 않는다.
   (저장소가 공개라 여기 적힌 값은 모두 공개된 것으로 본다. 보호는 Apps Script 서버가 한다.) */
(function (g) {
  var G = 'https://script.google.com/macros/s/';
  g.PLYSH_CFG = {
    owner: 'iamhyona@gmail.com',   // 화면 표시용. 실제 권한 판정은 서버(owner_ / isAdmin_)가 한다
    api: {
      plysh: G + 'AKfycbzpvNlxuCa95ZxGvg8N4SiPqmsPzyYx_n9ikhmdRlIng7VzWzks_WS6DDyviPXsfoaO/exec',
      memo:  G + 'AKfycbwFtL_qIuUMOxdD5wzj6Eltc67OTIScR4yJjMZWxLyPzn8K7Y5JhOBTDlf4wp9Av6lqSQ/exec',
      money: G + 'AKfycbwNkTpxm3YC9BZZMnD4mHIYPT8dmzKU3zdubMBKTuBCej0bRVvU6Egi7Z5Ra_Ct12QA/exec',
      label: G + 'AKfycbyWPVpzUVcpA8Q0P4KhYOTZvzyHp3vz9B715guo3yau6B-xoe32P9lgMoOSWv6iZdnJKA/exec',
      fonts: G + 'AKfycbz5UhKDReNbLSy3m3D--3wY5joT-oePkdGPQkZb9FjnveH9uERAcSBUsc3rGQo_9lvW/exec',
      formly: G + 'AKfycbztNA_eufGBd0ZnQtEaTdk5icyriETiTw2jx4jB4qS-gpEjk423U5V9-jo8NQokPyp1/exec'
    },
    /* 로그인한 구글 계정이 소유자인지(화면 표시용). 데이터 보호용이 아니다 */
    isOwner: function () {
      try {
        var w = String(localStorage.getItem('d4:who') || '').split(' · ').pop().trim().toLowerCase();
        return !!w && w === g.PLYSH_CFG.owner;
      } catch (e) { return false; }
    }
  };
})(window);
