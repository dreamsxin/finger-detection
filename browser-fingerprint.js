class BrowserFingerprint {
  constructor(options = {}) {
    // 默认配置：启用所有检测模块
    this.options = {
      ...{
        basic: true,
        canvas: true,
        webgl: true,
        mediaDevices: true,
        network: true,
        geolocation: true,
        fonts: true,
        behavior: false,
        fps: true,
        battery: true,
        storage: true,
        webrtc: true,
        audio: true,
        css: true,
        plugins: true,
        onModuleComplete: null,
        onComplete: null,
      },
      ...options,
    };
    this.fingerprintData = {};
  }

  // 基础信息检测 - 增强版
  async detectBasicInfo() {
    // 日期格式检测与语言匹配
    const dateFormats = this._detectDateFormat();

    // 新增: 时间戳精度检测 (CreepJS核心特征)
    const timestampPrecision = this._detectTimestampPrecision();

    // 获取屏幕方向信息
    const orientationInfo = screen.orientation
      ? `${screen.orientation.type} (${screen.orientation.angle}°)`
      : "不支持";

    // 检测是否为扩展显示器
    const isExtendedDisplay =
      screen.width > window.innerWidth * window.devicePixelRatio ||
      screen.height > window.innerHeight * window.devicePixelRatio;

    const result = {
      userAgent: navigator.userAgent,
      platform: navigator.platform,
      language: navigator.language,
      languages: navigator.languages?.join(", ") || "不支持",
      // 新增日期格式与语言匹配
      dateFormat: dateFormats.dateFormat,
      localePreference: dateFormats.localePreference,
      dateLanguageMatch: dateFormats.languageMatch ? "匹配" : "不匹配",
      hardwareConcurrency: navigator.hardwareConcurrency,
      deviceMemory: navigator.deviceMemory
        ? navigator.deviceMemory + "GB"
        : "未知",
      // 增强屏幕信息检测
      screenResolution: `${screen.width}x${screen.height}`,
      screenOrientation: orientationInfo,
      pixelDepth: screen.pixelDepth,
      colorDepth: screen.colorDepth,
      availableResolution: `${screen.availWidth}x${screen.availHeight}`,
      availablePosition: `top: ${screen.availTop}, left: ${screen.availLeft}`,
      viewportSize: `${window.innerWidth}x${window.innerHeight}`,
      outerSize: `${window.outerWidth}x${window.outerHeight}`,
      pixelRatio: window.devicePixelRatio,
      isExtendedDisplay: isExtendedDisplay ? "是" : "否",
      timezone: Intl.DateTimeFormat().resolvedOptions().timeZone,
      timezoneOffset: `${new Date().getTimezoneOffset() / 60}小时`, // 新增时区偏移
      touchSupport: navigator.maxTouchPoints > 0 ? "支持" : "不支持",
      touchPoints: navigator.maxTouchPoints,
      plugins: Array.from(navigator.plugins).map((p) => p.name),
      mimeTypes: Array.from(navigator.mimeTypes).map((m) => m.type),
      timestampPrecision: timestampPrecision
    };
    this.options.onModuleComplete?.("基础信息", result);
    return result;
  }

  // 新增: 时间戳精度检测 (CreepJS算法)
  _detectTimestampPrecision() {
    const samples = [];
    const start = performance.now();
    // 采集10个连续时间戳样本
    for (let i = 0; i < 10; i++) {
      samples.push(performance.now() - start);
    }
    // 计算最小差异
    const diffs = [];
    for (let i = 1; i < samples.length; i++) {
      diffs.push(samples[i] - samples[i-1]);
    }
    const minDiff = Math.min(...diffs.filter(d => d > 0));

    return {
      precision: minDiff < 0.1 ? '高精度(≤0.1ms)' : minDiff < 1 ? '中精度(≤1ms)' : '低精度(>1ms)',
      minDifference: minDiff.toFixed(6) + 'ms',
      isHighResolution: minDiff < 0.1
    };
  }


  // 辅助方法：检测日期格式与语言匹配
  _detectDateFormat() {
    const testDate = new Date(2023, 11, 25); // 固定日期：2023年12月25日
    const userLang = navigator.language;
    const locales = [
      userLang,
      "en-US",
      "en-GB",
      "fr-FR",
      "de-DE",
      "ja-JP",
      "zh-CN",
    ];
    const formats = {};
    let languageMatch = false;

    locales.forEach((locale) => {
      try {
        const formatter = new Intl.DateTimeFormat(locale);
        const parts = formatter.formatToParts(testDate);
        const dateStr = formatter.format(testDate);
        formats[locale] = dateStr;

        // 检测语言是否匹配日期格式
        if (locale === userLang) {
          const enFormat = new Intl.DateTimeFormat("en-US").format(testDate);
          const zhFormat = new Intl.DateTimeFormat("zh-CN").format(testDate);
          languageMatch =
            dateStr === zhFormat || dateStr.includes("/")
              ? dateStr.includes("月")
              : false;
        }
      } catch (e) {
        formats[locale] = "不支持";
      }
    });

    return {
      dateFormat: formats[userLang],
      localePreference: Object.entries(formats)
        .filter(([k, v]) => v !== "不支持")
        .map(([k, v]) => `${k}: ${v}`)
        .join("; "),
      languageMatch,
    };
  }

  // Canvas指纹检测
  async detectCanvasFingerprint() {
    const canvas = document.createElement("canvas");
    const ctx = canvas.getContext("2d");
    canvas.width = 256;
    canvas.height = 64;

    // 绘制复杂图形生成独特指纹
    ctx.fillStyle = "#f60";
    ctx.fillRect(0, 0, 256, 64);
    ctx.font = "18px Arial";
    ctx.fillStyle = "#fff";
    ctx.fillText("Browser Fingerprint", 10, 30);
    ctx.beginPath();
    ctx.arc(200, 32, 20, 0, Math.PI * 2);
    ctx.fillStyle = "rgba(0, 0, 255, 0.5)";
    ctx.fill();

    // 新增文本渲染变化检测
    ctx.font = "bold 12px serif";
    ctx.fillStyle = "#000";
    ctx.fillText("© 2023", 5, 55);

    const result = canvas.toDataURL();
    this.options.onModuleComplete?.("Canvas指纹", {
      canvasFingerprint: result.substring(0, 100) + "...",
    });
    return { canvasFingerprint: result };
  }

  // WebGL指纹检测 - 增强版
  async detectWebGLFingerprint() {
    try {
      const canvas = document.createElement("canvas");
      const gl =
        canvas.getContext("webgl") || canvas.getContext("experimental-webgl");
      if (!gl) {
        const result = { error: "浏览器不支持WebGL" };
        this.options.onModuleComplete?.("WebGL信息", result);
        return result;
      }

      const ext = gl.getExtension("WEBGL_debug_renderer_info");
      const debugInfo = ext
        ? {
            vendor: gl.getParameter(ext.UNMASKED_VENDOR_WEBGL),
            renderer: gl.getParameter(ext.UNMASKED_RENDERER_WEBGL),
          }
        : { error: "无法获取详细渲染信息" };

      // 新增WebGL能力检测
      const capabilities = {
        shaderPrecision:
          gl.getShaderPrecisionFormat(gl.VERTEX_SHADER, gl.HIGH_FLOAT)
            ?.precision || "不支持",
        maxTextureSize: gl.getParameter(gl.MAX_TEXTURE_SIZE),
        maxRenderbufferSize: gl.getParameter(gl.MAX_RENDERBUFFER_SIZE),
        extensions: gl.getSupportedExtensions()?.join(", ") || "无",
        // CreepJS风格扩展详情
        extensionDetails: this._getWebGLExtensionDetails(gl),
        limits: this._getWebGLLimits(gl),
      };

      const result = { ...debugInfo, ...capabilities };
      this.options.onModuleComplete?.("WebGL信息", result);
      return result;
    } catch (e) {
      console.error("WebGL检测失败:", e);
      const result = { error: `检测失败: ${e.message}` };
      this.options.onModuleComplete?.("WebGL信息", result);
      return result;
    }
  }

  // 新增: WebGL扩展详情
  _getWebGLExtensionDetails(gl) {
    const keyExtensions = [
      "ANGLE_instanced_arrays",
      "EXT_blend_minmax",
      "EXT_color_buffer_float",
      "EXT_float_blend",
      "EXT_frag_depth",
      "EXT_shader_texture_lod",
      "EXT_texture_compression_bptc",
      "EXT_texture_compression_rgtc",
      "EXT_texture_filter_anisotropic",
      "OES_element_index_uint",
      "OES_fbo_render_mipmap",
      "OES_standard_derivatives",
      "OES_texture_float",
      "OES_texture_float_linear",
      "OES_texture_half_float",
      "OES_texture_half_float_linear",
      "OES_vertex_array_object",
      "WEBGL_color_buffer_float",
      "WEBGL_compressed_texture_astc",
      "WEBGL_compressed_texture_etc",
      "WEBGL_compressed_texture_etc1",
      "WEBGL_compressed_texture_pvrtc",
      "WEBGL_compressed_texture_s3tc",
      "WEBGL_debug_renderer_info",
      "WEBGL_debug_shaders",
      "WEBGL_depth_texture",
      "WEBGL_draw_buffers",
      "WEBGL_lose_context",
    ];

    return keyExtensions.reduce((acc, extName) => {
      acc[extName] = !!gl.getExtension(extName);
      return acc;
    }, {});
  }

  // 新增: WebGL限制参数
  _getWebGLLimits(gl) {
    return {
      maxAttributes: gl.getParameter(gl.MAX_VERTEX_ATTRIBS),
      maxUniforms: gl.getParameter(gl.MAX_VERTEX_UNIFORM_VECTORS),
      maxVaryings: gl.getParameter(gl.MAX_VARYING_VECTORS),
      maxTextureUnits: gl.getParameter(gl.MAX_TEXTURE_IMAGE_UNITS),
      maxCombineTextures: gl.getParameter(gl.MAX_COMBINED_TEXTURE_IMAGE_UNITS),
    };
  }

  // 媒体设备检测
  async detectMediaDevices() {
    try {
      // 先检查权限状态
      const permissionStatus = await navigator.permissions.query({
        name: "camera",
      });

      // 如果权限未授予，请求访问媒体设备
      if (permissionStatus.state !== "granted") {
        try {
          await navigator.mediaDevices.getUserMedia({ video: true });
        } catch (e) {
          console.log("用户拒绝媒体设备权限");
        }
      }

      // 获取设备列表
      const devices = await navigator.mediaDevices.enumerateDevices();
      const result = devices.map((device) => ({
        kind: device.kind,
        deviceId: device.deviceId
          ? device.deviceId.substring(0, 8) + "..."
          : "未知",
        label: device.label || "未授权访问",
      }));

      this.options.onModuleComplete?.("媒体设备", result);
      return result;
    } catch (e) {
      console.error("媒体设备检测失败:", e);
      const result = { error: `无法访问媒体设备: ${e.message}` };
      this.options.onModuleComplete?.("媒体设备", result);
      return result;
    }
  }

  // 网络信息检测
  async detectNetworkInfo() {
    try {
      const connection =
        navigator.connection ||
        navigator.mozConnection ||
        navigator.webkitConnection;
      if (!connection) {
        const result = { error: "浏览器不支持网络信息API" };
        this.options.onModuleComplete?.("网络信息", result);
        return result;
      }

      const result = {
        type: this._getNetworkType(connection.type),
        effectiveType: connection.effectiveType || "unknown",
        downlink: connection.downlink ? connection.downlink + " Mbps" : "未知",
        rtt: connection.rtt ? connection.rtt + " ms" : "未知",
        saveData: connection.saveData ? "启用" : "禁用",
        // 新增网络特性检测
        bandwidth: connection.downlinkMax
          ? connection.downlinkMax + " Mbps"
          : "未知",
        metered: connection.metered ? "是" : "否",
      };

      this.options.onModuleComplete?.("网络信息", result);
      return result;
    } catch (e) {
      console.error("网络信息检测失败:", e);
      const result = { error: `获取失败: ${e.message}` };
      this.options.onModuleComplete?.("网络信息", result);
      return result;
    }
  }

  // 辅助方法：标准化网络类型名称
  _getNetworkType(type) {
    const typeMap = {
      bluetooth: "蓝牙",
      cellular: "蜂窝网络",
      ethernet: "以太网",
      none: "无网络",
      wifi: "WiFi",
      wimax: "WiMAX",
      other: "其他",
      unknown: "未知",
    };
    return typeMap[type] || type || "未知";
  }

  // 地理位置检测
  async detectGeolocation() {
    return new Promise((resolve) => {
      if (!navigator.geolocation) {
        const result = { error: "浏览器不支持地理位置" };
        this.options.onModuleComplete?.("地理位置", result);
        resolve(result);
        return;
      }

      // 检查地理位置权限状态
      if (navigator.permissions) {
        navigator.permissions.query({ name: "geolocation" }).then((status) => {
          if (status.state === "denied") {
            const result = {
              error: "地理位置权限已被拒绝，请在浏览器设置中启用",
            };
            this.options.onModuleComplete?.("地理位置", result);
            resolve(result);
            return;
          }
          this._getCurrentPosition(resolve);
        });
      } else {
        this._getCurrentPosition(resolve);
      }
    });
  }

  // 辅助方法：获取地理位置
  _getCurrentPosition(resolve) {
    const timeoutId = setTimeout(() => {
      const result = { error: "获取位置超时" };
      this.options.onModuleComplete?.("地理位置", result);
      resolve(result);
    }, 15000); // 延长超时时间

    navigator.geolocation.getCurrentPosition(
      (position) => {
        clearTimeout(timeoutId);
        const result = {
          latitude: position.coords.latitude.toFixed(4),
          longitude: position.coords.longitude.toFixed(4),
          accuracy: position.coords.accuracy + "米",
          altitude: position.coords.altitude
            ? position.coords.altitude.toFixed(1) + "米"
            : "未知",
        };
        this.options.onModuleComplete?.("地理位置", result);
        resolve(result);
      },
      (error) => {
        clearTimeout(timeoutId);
        let errorMsg = "无法获取地理位置";
        switch (error.code) {
          case error.PERMISSION_DENIED:
            errorMsg = "用户拒绝授予地理位置权限";
            break;
          case error.POSITION_UNAVAILABLE:
            errorMsg = "位置信息不可用";
            break;
          case error.TIMEOUT:
            errorMsg = "获取位置超时";
            break;
        }
        console.error("地理位置获取失败:", errorMsg);
        const result = { error: errorMsg };
        this.options.onModuleComplete?.("地理位置", result);
        resolve(result);
      },
      { timeout: 15000, maximumAge: 0, enableHighAccuracy: false }
    );
  }

  // 字体检测 - 扩展版
  async detectFonts() {
    if (!document.body) {
      console.error("DOM未就绪，无法检测字体");
      this.options.onModuleComplete?.("系统字体", { error: "DOM未就绪" });
      return { error: "DOM未就绪" };
    }

    // 扩展字体列表 (CreepJS风格)
    const fontList = [
      // 英文字体
      "Arial",
      "Helvetica",
      "Times New Roman",
      "Courier New",
      "Georgia",
      "Verdana",
      "Tahoma",
      "Impact",
      "Comic Sans MS",
      "Trebuchet MS",
      // 中文字体
      "Microsoft YaHei",
      "SimSun",
      "SimHei",
      "WenQuanYi Micro Hei",
      "Heiti SC",
      // 专业字体
      "Adobe Garamond Pro",
      "Calibri",
      "Cambria",
      "Garamond",
      "Palatino",
      // 特殊字体
      "Symbol",
      "Webdings",
      "Wingdings",
      "Arial Unicode MS",
      "MS Gothic",
    ];

    const detectedFonts = [];
    const testElement = document.createElement("span");
    testElement.style.cssText =
      "position:absolute;visibility:hidden;font-size:20px;white-space:nowrap";
    testElement.innerText =
      "abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789";
    document.body.appendChild(testElement);

    // 基准字体宽度
    testElement.style.fontFamily = "monospace";
    const baseWidth = testElement.offsetWidth;
    const baseHeight = testElement.offsetHeight;

    // 检测每种字体并记录度量差异 (CreepJS增强)
    for (const font of fontList) {
      testElement.style.fontFamily = `'${font}', monospace`;
      const width = testElement.offsetWidth;
      const height = testElement.offsetHeight;
      if (width !== baseWidth || height !== baseHeight) {
        detectedFonts.push({
          name: font,
          widthDelta: width - baseWidth,
          heightDelta: height - baseHeight,
          ratio: (width / height).toFixed(4),
        });
      }
    }

    document.body.removeChild(testElement);
    const result =
      detectedFonts.length > 0 ? detectedFonts : { error: "未检测到字体" };
    this.options.onModuleComplete?.("系统字体", result);
    return result;
  }

  // FPS性能检测
  async detectFPS() {
    return new Promise((resolve) => {
      if (!window.requestAnimationFrame) {
        const result = { error: "浏览器不支持FPS检测" };
        this.options.onModuleComplete?.("FPS性能", result);
        resolve(result);
        return;
      }

      const duration = 1000; // 检测持续时间(ms)
      let frames = 0;
      const startTime = performance.now();

      const frameCounter = (timestamp) => {
        frames++;
        const elapsed = timestamp - startTime;

        if (elapsed < duration) {
          requestAnimationFrame(frameCounter);
        } else {
          const fps = Math.round((frames * 1000) / elapsed);
          const result = {
            fps,
            performance: this._getFPSPerformanceLevel(fps),
            duration: Math.round(elapsed),
            frames,
          };
          this.options.onModuleComplete?.("FPS性能", result);
          resolve(result);
        }
      };

      requestAnimationFrame(frameCounter);
    });
  }

  // 辅助方法：根据FPS值判断性能等级
  _getFPSPerformanceLevel(fps) {
    if (fps >= 55) return "优秀";
    if (fps >= 30) return "良好";
    if (fps >= 20) return "一般";
    return "较差";
  }

  // 新增：电池状态检测
  async detectBatteryStatus() {
    try {
      if (!navigator.getBattery) {
        const result = { error: "浏览器不支持电池状态API" };
        this.options.onModuleComplete?.("电池状态", result);
        return result;
      }

      const battery = await navigator.getBattery();
      const result = {
        charging: battery.charging ? "是" : "否",
        chargingTime:
          battery.chargingTime > 0
            ? this._formatTime(battery.chargingTime)
            : "已充满",
        dischargingTime:
          battery.dischargingTime > 0
            ? this._formatTime(battery.dischargingTime)
            : "未知",
        level: `${(battery.level * 100).toFixed(0)}%`,
      };

      this.options.onModuleComplete?.("电池状态", result);
      return result;
    } catch (e) {
      console.error("电池状态检测失败:", e);
      const result = { error: `获取失败: ${e.message}` };
      this.options.onModuleComplete?.("电池状态", result);
      return result;
    }
  }

  // 辅助方法：格式化时间（秒转时分秒）
  _formatTime(seconds) {
    if (seconds === Infinity) return "未知";
    const hours = Math.floor(seconds / 3600);
    const minutes = Math.floor((seconds % 3600) / 60);
    const secs = Math.floor(seconds % 60);

    if (hours > 0) return `${hours}小时${minutes}分钟`;
    if (minutes > 0) return `${minutes}分钟${secs}秒`;
    return `${secs}秒`;
  }

  // 新增：存储能力检测
  async detectStorage() {
    try {
      // 测试localStorage
      const localStorageTest = this._testStorage("localStorage");
      // 测试sessionStorage
      const sessionStorageTest = this._testStorage("sessionStorage");
      // 测试IndexedDB
      const indexedDBTest = await this._testIndexedDB();
      // 测试Cookie
      const cookieTest = this._testCookie();
      // 新增存储配额检测
      const storageQuota = await this._detectStorageQuota();

      const result = {
        localStorage: localStorageTest,
        sessionStorage: sessionStorageTest,
        indexedDB: indexedDBTest,
        cookie: cookieTest,
        // 新增存储大小信息
        estimatedSize: {
          localStorage:
            localStorageTest !== "不支持"
              ? this._formatSize(
                  unescape(encodeURIComponent(JSON.stringify(localStorage)))
                    .length
                )
              : "N/A",
        },
        // 添加配额信息
        quota: storageQuota,
      };

      this.options.onModuleComplete?.("存储信息", result);
      return result;
    } catch (e) {
      console.error("存储检测失败:", e);
      const result = { error: `检测失败: ${e.message}` };
      this.options.onModuleComplete?.("存储信息", result);
      return result;
    }
  }

  // 辅助方法：测试存储API
  _testStorage(type) {
    try {
      if (!window[type]) return "不支持";
      const testKey = "fp_test_" + Math.random().toString(36).substr(2, 9);
      window[type].setItem(testKey, "test_value");
      window[type].removeItem(testKey);
      return "支持";
    } catch (e) {
      return `不支持: ${e.message.split(":")[0]}`;
    }
  }

  // 辅助方法：测试IndexedDB
  _testIndexedDB() {
    return new Promise((resolve) => {
      if (!window.indexedDB) {
        resolve("不支持");
        return;
      }

      const request = window.indexedDB.open(
        "fp_test_db_" + Math.random().toString(36).substr(2, 9),
        1
      );
      request.onupgradeneeded = (event) =>
        event.target.result.createObjectStore("test");
      request.onsuccess = () => {
        request.result.close();
        window.indexedDB.deleteDatabase(request.result.name);
        resolve("支持");
      };
      request.onerror = () =>
        resolve(`不支持: ${request.error?.message || "未知错误"}`);
    });
  }

  // 新增：检测存储配额
  async _detectStorageQuota() {
    if (!navigator.storage || !navigator.storage.estimate) {
      return { error: "不支持配额检测" };
    }
    try {
      const estimate = await navigator.storage.estimate();
      return {
        quota: this._formatSize(estimate.quota),
        usage: this._formatSize(estimate.usage),
        usageRatio: estimate.quota
          ? ((estimate.usage / estimate.quota) * 100).toFixed(2) + "%"
          : "N/A",
      };
    } catch (e) {
      return { error: `配额检测失败: ${e.message}` };
    }
  }

  // 辅助方法：测试Cookie
  _testCookie() {
    try {
      document.cookie = "fp_test=1; SameSite=Lax; Secure";
      const supported = document.cookie.indexOf("fp_test=1") !== -1;
      document.cookie =
        "fp_test=; expires=Thu, 01 Jan 1970 00:00:00 UTC; path=/;";
      return supported ? "支持" : "不支持";
    } catch (e) {
      return `不支持: ${e.message.split(":")[0]}`;
    }
  }

  // 辅助方法：格式化大小（字节转人类可读格式）
  _formatSize(bytes) {
    if (bytes === 0) return "0 Bytes";
    const k = 1024;
    const sizes = ["Bytes", "KB", "MB"];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + " " + sizes[i];
  }

  // WebRTC IP检测 - 增强版
  async detectWebRTC() {
    return new Promise((resolve) => {
      if (!window.RTCPeerConnection) {
        const result = { error: "浏览器不支持WebRTC" };
        this.options.onModuleComplete?.("WebRTC信息", result);
        resolve(result);
        return;
      }

      const ips = new Set();
      const pc = new RTCPeerConnection({
        iceServers: [
          { urls: "stun:stun.l.google.com:19302" },
          { urls: "stun:stun1.l.google.com:19302" },
          { urls: "stun:stun2.l.google.com:19302" },
          { urls: "stun:stun3.l.google.com:19302" },
        ],
        iceCandidatePoolSize: 10,
      });
      let timeoutId;

      // 设置超时
      timeoutId = setTimeout(() => {
        pc.close();
        const result =
          ips.size > 0
            ? {
                localIPs: Array.from(ips).map((ip) => this._maskIP(ip)),
                ipCount: ips.size,
                detectionTime: "8秒超时",
              }
            : { error: "无法获取IP信息" };
        this.options.onModuleComplete?.("WebRTC信息", result);
        resolve(result);
      }, 8000);

      // 创建数据通道触发ICE收集
      pc.createDataChannel("");
      pc.createOffer()
        .then((offer) => pc.setLocalDescription(offer))
        .catch((e) => {
          clearTimeout(timeoutId);
          const result = { error: `创建连接失败: ${e.message}` };
          this.options.onModuleComplete?.("WebRTC信息", result);
          resolve(result);
        });

      // 收集ICE候选者
      pc.onicecandidate = (event) => {
        if (!event.candidate) return;
        // 解析IP地址（支持IPv4和IPv6）
        const ipRegex =
          /([0-9]{1,3}(\.[0-9]{1,3}){3}|[a-f0-9]{1,4}(:[a-f0-9]{1,4}){7})/;
        const match = event.candidate.candidate.match(ipRegex);
        if (match) {
          const ip = match[1];
          // 过滤内网IP和本地回环地址
          if (!this._isPrivateIP(ip)) {
            ips.add(ip);
          } else if (this.options.includePrivateIP) {
            ips.add(ip);
          }
        }
      };

      // 连接关闭时清理
      pc.oniceconnectionstatechange = () => {
        if (
          pc.iceConnectionState === "failed" ||
          pc.iceConnectionState === "closed"
        ) {
          clearTimeout(timeoutId);
          const result =
            ips.size > 0
              ? {
                  localIPs: Array.from(ips).map((ip) => this._maskIP(ip)),
                  ipCount: ips.size,
                  detectionTime: new Date().toLocaleTimeString(),
                }
              : { error: "连接失败" };
          this.options.onModuleComplete?.("WebRTC信息", result);
          resolve(result);
        }
      };
    });
  }

  // 辅助方法：判断是否为私有IP
  _isPrivateIP(ip) {
    const parts = ip.split(".");
    return (
      // IPv4私有地址范围
      parts[0] === "10" ||
      (parts[0] === "172" && parts[1] >= 16 && parts[1] <= 31) ||
      (parts[0] === "192" && parts[1] === "168") ||
      // 本地回环地址
      parts[0] === "127" ||
      // IPv6本地地址
      ip.startsWith("fe80:") ||
      ip.startsWith("::1")
    );
  }

  // 辅助方法：部分隐藏IP地址
  _maskIP(ip) {
    if (ip.includes(":")) {
      // IPv6 - 保留前半部分
      const parts = ip.split(":");
      return parts.slice(0, 4).join(":") + "::隐藏";
    } else {
      // IPv4 - 保留前两段
      const parts = ip.split(".");
      return `${parts[0]}.${parts[1]}.xxx.xxx`;
    }
  }

  // 新增：音频指纹检测
  async detectAudioFingerprint() {
    try {
      if (!window.AudioContext && !window.webkitAudioContext) {
        const result = { error: "浏览器不支持音频指纹检测" };
        this.options.onModuleComplete?.("音频指纹", result);
        return result;
      }

      const AudioContext = window.AudioContext || window.webkitAudioContext;
      const ctx = new AudioContext();
      const oscillator = ctx.createOscillator();
      const analyser = ctx.createAnalyser();
      const gainNode = ctx.createGain();

      oscillator.type = "sine";
      oscillator.frequency.value = 440; // A4音
      gainNode.gain.value = 0.0;

      oscillator.connect(gainNode);
      gainNode.connect(analyser);
      analyser.connect(ctx.destination);

      oscillator.start();
      oscillator.stop(ctx.currentTime + 0.1);

      // 等待音频处理完成
      await new Promise((resolve) => setTimeout(resolve, 100));

      const bufferLength = analyser.frequencyBinCount;
      const dataArray = new Uint8Array(bufferLength);
      analyser.getByteFrequencyData(dataArray);

      // 生成指纹（取前32个频率点的哈希）
      const fingerprint = Array.from(dataArray.slice(0, 32))
        .map((v) => v.toString(16).padStart(2, "0"))
        .join("");

      const result = { fingerprint: fingerprint };
      this.options.onModuleComplete?.("音频指纹", result);
      return result;
    } catch (e) {
      console.error("音频指纹检测失败:", e);
      const result = { error: `检测失败: ${e.message}` };
      this.options.onModuleComplete?.("音频指纹", result);
      return result;
    }
  }
  // 新增：CSS特性检测
  async detectCSSFeatures() {
    const testElement = document.createElement("div");
    const features = {
      backdropFilter: "backdrop-filter" in testElement.style,
      maskImage:
        "maskImage" in testElement.style ||
        "-webkit-mask-image" in testElement.style,
      cssGrid: "grid" in testElement.style || "msGrid" in testElement.style,
      cssVariables:
        "CSS" in window &&
        "supports" in window.CSS &&
        window.CSS.supports("--test: 0"),
      scrollSnap:
        "scrollSnapType" in testElement.style ||
        "-webkit-scrollSnapType" in testElement.style,
    };
    return features;
  }

  // 新增: 浏览器插件检测
  async detectPlugins() {
    try {
      // 首先检查插件API是否可用
      if (typeof navigator.plugins === 'undefined') {
        const result = { error: "浏览器不支持插件API" };
        this.options.onModuleComplete?.('浏览器插件', result);
        return result;
      }

      // 安全地获取插件列表（修复核心错误）
      let pluginList;
      try {
        // 使用多种方式尝试转换为数组，确保兼容性
        pluginList = Array.isArray(navigator.plugins) ? navigator.plugins : 
                    Array.from ? Array.from(navigator.plugins) : 
                    [].slice.call(navigator.plugins);
      } catch (e) {
        console.error('插件列表转换失败:', e);
        pluginList = [];
      }

      if (pluginList.length === 0) {
        const result = { error: "未检测到插件或浏览器限制访问" };
        this.options.onModuleComplete?.('浏览器插件', result);
        return result;
      }

      // 收集插件信息 (增加错误处理)
      const plugins = [];
      for (let i = 0; i < pluginList.length; i++) {
        try {
          const plugin = pluginList[i];
          plugins.push({
            name: plugin.name || "未知名称",
            filename: plugin.filename || "未知文件名",
            description: plugin.description || "无描述",
            version: plugin.version || "未知版本",
            // 处理mimeTypes可能为undefined的情况
            mimeTypes: plugin.mimeTypes ? Array.from(plugin.mimeTypes).map(mt => ({
              type: mt.type || "未知类型",
              suffixes: mt.suffixes || "无后缀"
            })) : []
          });
        } catch (e) {
          console.error(`处理插件${i}时出错:`, e);
          plugins.push({ error: `插件处理失败: ${e.message}` });
        }
      }

      // 添加扩展检测
      const extensions = await this._detectExtensions();

      const result = {
        plugins,
        extensions,
        pluginCount: plugins.length,
        mimeTypeCount: plugins.reduce((sum, p) => sum + p.mimeTypes.length, 0)
      };

      this.options.onModuleComplete?.('浏览器插件', result);
      return result;
    } catch (e) {
      console.error('插件检测失败:', e);
      const result = { error: `检测失败: ${e.message}` };
      this.options.onModuleComplete?.('浏览器插件', result);
      return result;
    }
  }

  // 辅助: 扩展检测
  async _detectExtensions() {
    // 扩展检测需要特殊权限，这里使用间接检测方法
    const extensionHints = {
      hasAdblock: false,
      hasPrivacyBadger: false,
      hasScriptBlocker: false
    };

    // 尝试检测广告拦截器 (CreepJS技术)
    const adblockTest = document.createElement('div');
    adblockTest.style.cssText = 'position:absolute;top:-1000px;height:1px;width:1px;';
    adblockTest.className = 'pub_300x250 pub_300x250m pub_728x90 text-ad textAd text_ad text_ads text-ads text-ad-links';
    adblockTest.innerHTML = '<!-- ads by google -->';
    document.body.appendChild(adblockTest);

    // 检测广告拦截器特征
    extensionHints.hasAdblock = adblockTest.offsetHeight === 0;
    document.body.removeChild(adblockTest);

    return extensionHints;
  }


  // 生成唯一指纹标识符
  async generateFingerprintId(data) {
    try {
      if (!window.crypto || !window.crypto.subtle) {
        throw new Error("加密API不可用");
      }
      const encoder = new TextEncoder();
      const buffer = encoder.encode(JSON.stringify(data));
      const hashBuffer = await crypto.subtle.digest("SHA-256", buffer);
      const hashArray = Array.from(new Uint8Array(hashBuffer));
      return hashArray.map((b) => b.toString(16).padStart(2, "0")).join("");
    } catch (error) {
      console.warn("使用降级哈希方案:", error);
      return this.simpleHash(JSON.stringify(data));
    }
  }

  // 简单哈希降级方案
  simpleHash(str) {
    let hash = 0;
    for (let i = 0; i < str.length; i++) {
      const char = str.charCodeAt(i);
      hash = (hash << 5) - hash + char;
      hash = hash & hash; // 转换为32位整数
    }
    return Math.abs(hash).toString(16).padStart(8, "0");
  }

  // 主方法：获取完整指纹
  async getFingerprint() {
    this.fingerprintData = {};
    const detectionPromises = [];

    console.log("开始指纹检测...");

    // 并行检测模块 - 低资源消耗
    if (this.options.basic) {
      detectionPromises.push(
        this.detectBasicInfo().then((result) => {
          this.fingerprintData.basic = result;
        })
      );
    }

    // 新增CSS特性检测调用
    if (this.options.css) {
      detectionPromises.push(
        Promise.resolve(this.detectCSSFeatures()).then((result) => {
          this.fingerprintData.cssFeatures = result;
          this.options.onModuleComplete?.("CSS特性", result);
        })
      );
    }

    // 新增插件检测
    if (this.options.plugins) {
      detectionPromises.push(
        this.detectPlugins().then((result) => {
          this.fingerprintData.plugins = result;
        })
      );
    }


    if (this.options.fps) {
      detectionPromises.push(
        this.detectFPS().then((result) => {
          this.fingerprintData.fps = result;
        })
      );
    }

    if (this.options.battery) {
      detectionPromises.push(
        this.detectBatteryStatus().then((result) => {
          this.fingerprintData.battery = result;
        })
      );
    }

    if (this.options.storage) {
      detectionPromises.push(
        this.detectStorage().then((result) => {
          this.fingerprintData.storage = result;
        })
      );
    }

    // 等待低资源模块完成
    await Promise.all(detectionPromises);

    // 并行检测模块 - 高资源消耗/需授权
    const highResourcePromises = [];

    if (this.options.mediaDevices) {
      highResourcePromises.push(
        this.detectMediaDevices().then((result) => {
          this.fingerprintData.mediaDevices = result;
        })
      );
    }

    if (this.options.geolocation) {
      highResourcePromises.push(
        this.detectGeolocation().then((result) => {
          this.fingerprintData.geolocation = result;
        })
      );
    }

    if (this.options.fonts) {
      highResourcePromises.push(
        this.detectFonts().then((result) => {
          this.fingerprintData.fonts = result;
        })
      );
    }

    if (this.options.webrtc) {
      highResourcePromises.push(
        this.detectWebRTC().then((result) => {
          this.fingerprintData.webrtc = result;
        })
      );
    }

    if (this.options.audio) {
      // 新增音频指纹检测
      highResourcePromises.push(
        this.detectAudioFingerprint().then((result) => {
          this.fingerprintData.audio = result;
        })
      );
    }

    // 等待高资源模块完成
    await Promise.all(highResourcePromises);

    // 顺序执行图形相关检测（避免GPU资源竞争）
    if (this.options.canvas) {
      this.fingerprintData.canvas = await this.detectCanvasFingerprint();
    }

    if (this.options.webgl) {
      this.fingerprintData.webgl = await this.detectWebGLFingerprint();
    }

    if (this.options.network) {
      this.fingerprintData.network = await this.detectNetworkInfo();
    }

    // 生成指纹ID
    const fingerprintId = await this.generateFingerprintId(
      this.fingerprintData
    );
    const result = {
      fingerprintId,
      components: this.fingerprintData,
      // 新增检测统计信息
      statistics: {
        moduleCount: Object.keys(this.fingerprintData).length,
        completedAt: new Date().toLocaleString(),
      },
    };

    // 触发全部完成回调
    this.options.onComplete?.(result);
    return result;
  }
}
