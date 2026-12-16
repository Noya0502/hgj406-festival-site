/**
 * ============================================================
 * 姓名：胡国静 | 学号：24003140406 | 时间：2026-12-16 | 大模型：DeepSeek-V4.1-Flash
 * ============================================================
 * 登录 / 注册脚本：表单校验、提交接口、token 本地保存
 * ============================================================
 */

(function () {
  const HGJ406_API = 'http://localhost:3000/api/hgj406';

  /** 提交 JSON 到接口 */
  async function hgj406_post(path, body) {
    const res = await fetch(HGJ406_API + path, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body)
    });
    return res.json();
  }

  /** GET 请求接口（用于取图形验证码） */
  async function hgj406_get(path) {
    const res = await fetch(HGJ406_API + path);
    return res.json();
  }

  /* ---------------- 图形验证码 ---------------- */
  const hgj406_captchaImg = document.getElementById('captchaImg');
  const hgj406_captchaInput = document.getElementById('captcha');
  let hgj406_captchaId = '';

  /**
   * 拉取一张新验证码并显示到 img 上
   * 后端返回 { id, image }，image 为 svg 的 base64 data URI
   */
  async function hgj406_loadCaptcha() {
    if (!hgj406_captchaImg) return;
    try {
      const json = await hgj406_get('/captcha');
      if (json.code !== 0) return;
      hgj406_captchaId = json.data.id;
      hgj406_captchaImg.src = json.data.image;
    } catch (err) {
      hgj406_setErr('errCaptcha', '验证码加载失败，请确认后端已启动');
    }
  }

  /** 校验前端填写的验证码是否为空，返回 true 表示通过 */
  function hgj406_checkCaptcha() {
    const code = hgj406_captchaInput ? hgj406_captchaInput.value.trim() : '';
    if (!hgj406_captchaId || !/^[A-Za-z0-9]{4}$/.test(code)) {
      hgj406_setErr('errCaptcha', '请输入图中 4 位字符');
      return false;
    }
    hgj406_setErr('errCaptcha', '');
    return true;
  }

  /** 验证码用错后清空输入并换一张 */
  function hgj406_resetCaptcha() {
    if (hgj406_captchaInput) hgj406_captchaInput.value = '';
    hgj406_loadCaptcha();
  }

  if (hgj406_captchaImg) {
    hgj406_captchaImg.addEventListener('click', hgj406_loadCaptcha);
    hgj406_loadCaptcha();
  }

  /** 写入/清除错误提示 */
  function hgj406_setErr(id, msg) {
    const el = document.getElementById(id);
    if (el) el.textContent = msg || '';
  }

  const loginForm = document.getElementById('loginForm');
  const regForm = document.getElementById('registerForm');

  /* ---------------- 登录 ---------------- */
  if (loginForm) {
    loginForm.addEventListener('submit', async function (e) {
      e.preventDefault();

      const username = document.getElementById('username').value.trim();
      const password = document.getElementById('password').value;
      let pass = true;

      if (!/^[A-Za-z0-9_]{4,16}$/.test(username)) {
        hgj406_setErr('errUsername', '用户名为 4–16 位字母、数字或下划线');
        pass = false;
      } else {
        hgj406_setErr('errUsername', '');
      }

      if (password.length < 6) {
        hgj406_setErr('errPassword', '密码至少 6 位');
        pass = false;
      } else {
        hgj406_setErr('errPassword', '');
      }

      if (!hgj406_checkCaptcha()) pass = false;

      if (!pass) return;

      const btn = loginForm.querySelector('button[type="submit"]');
      btn.disabled = true;
      btn.textContent = '登录中…';

      try {
        const json = await hgj406_post('/user/login', {
          username: username,
          password: password,
          captchaId: hgj406_captchaId,
          captchaCode: hgj406_captchaInput.value.trim()
        });
        btn.disabled = false;
        btn.textContent = '登 录';

        if (json.code !== 0) {
          if (json.code === 1005) {
            hgj406_setErr('errCaptcha', json.msg || '验证码错误');
            hgj406_resetCaptcha();
          } else {
            hgj406_setErr('errPassword', json.msg || '登录失败');
          }
          return;
        }

        localStorage.setItem('hgj406_token', json.data.token);
        localStorage.setItem('hgj406_user', JSON.stringify(json.data.user));
        if (document.getElementById('remember').checked) {
          localStorage.setItem('hgj406_remember', '1');
        } else {
          localStorage.removeItem('hgj406_remember');
        }

        location.href = 'profile.html';
      } catch (err) {
        btn.disabled = false;
        btn.textContent = '登 录';
        hgj406_setErr('errPassword', '无法连接服务器，请确认后端已启动');
      }
    });
  }

  /* ---------------- 注册 ---------------- */
  if (regForm) {
    regForm.addEventListener('submit', async function (e) {
      e.preventDefault();

      const username = document.getElementById('regUser').value.trim();
      const email = document.getElementById('regMail').value.trim();
      const pwd = document.getElementById('regPwd').value;
      const pwd2 = document.getElementById('regPwd2').value;
      const agree = document.getElementById('agree').checked;
      let pass = true;

      if (!/^[A-Za-z0-9_]{4,16}$/.test(username)) {
        hgj406_setErr('errRegUser', '用户名为 4–16 位字母、数字或下划线');
        pass = false;
      } else {
        hgj406_setErr('errRegUser', '');
      }

      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
        hgj406_setErr('errRegMail', '请输入正确的邮箱地址');
        pass = false;
      } else {
        hgj406_setErr('errRegMail', '');
      }

      if (pwd.length < 6 || !/[A-Za-z]/.test(pwd) || !/\d/.test(pwd)) {
        hgj406_setErr('errRegPwd', '密码至少 6 位，且需包含字母与数字');
        pass = false;
      } else {
        hgj406_setErr('errRegPwd', '');
      }

      if (pwd2 !== pwd || !pwd2) {
        hgj406_setErr('errRegPwd2', '两次输入的密码不一致');
        pass = false;
      } else {
        hgj406_setErr('errRegPwd2', '');
      }

      if (!agree) {
        alert('请先阅读并同意服务条款');
        pass = false;
      }

      if (!hgj406_checkCaptcha()) pass = false;

      if (!pass) return;

      const btn = regForm.querySelector('button[type="submit"]');
      btn.disabled = true;
      btn.textContent = '注册中…';

      try {
        const json = await hgj406_post('/user/register', {
          username: username,
          email: email,
          password: pwd,
          captchaId: hgj406_captchaId,
          captchaCode: hgj406_captchaInput.value.trim()
        });
        btn.disabled = false;
        btn.textContent = '注 册';

        if (json.code !== 0) {
          if (json.code === 1005) {
            hgj406_setErr('errCaptcha', json.msg || '验证码错误');
            hgj406_resetCaptcha();
          } else {
            hgj406_setErr('errRegUser', json.msg || '注册失败');
          }
          return;
        }

        alert('注册成功，请登录');
        location.href = 'login.html';
      } catch (err) {
        btn.disabled = false;
        btn.textContent = '注 册';
        hgj406_setErr('errRegUser', '无法连接服务器，请确认后端已启动');
      }
    });
  }
})();
