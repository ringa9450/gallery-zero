window.GALLERY = {
  title: '第零美术馆｜GALLERY ZERO',
  season: {
    opens: '2027.01.01',
    closes: '2027.01.31',
    // 可手动切换为 closed 预览闭馆页。部署前可在此接入日期判断。
    state: 'preview',
  },
  themes: {
    normal: {
      paper: '#f4f2ed', surface: '#eae8e6', ink: '#25243c', muted: '#565367',
      line: '#c9c5ce', accent: '#564d79', deep: '#27243f', metal: '#ddd2be',
      focus: '#675297',
    },
    incident: {
      paper: '#170f13', surface: '#201217', ink: '#f3dedb', muted: '#ceb1af',
      line: '#5d353b', accent: '#ec9ca0', deep: '#251318', metal: '#f2c4bc',
      focus: '#f8a6a6',
    },
  },
  member: {
    name: '雪',
    number: '1208',
    level: '终身荣誉会员',
    access: '全部展厅',
    issued: '2027.01.01',
    expires: '永久',
  },
  showForthcoming: true,
  exhibitions: [
    {
      id: 'EX.00', title: '恶意肖像', series: '开馆纪念特展', open: true,
      date: '2027.01.01',
      artwork: {
        title: '恶意肖像', artist: '世界线匹配失败', medium: '数字绘画', origin: '世界线未载明',
        // 展品加载适配器只读取此对象。后续可增加本地密文资源类型与解密适配器。
        normal: { type: 'image', path: 'assets/0/Ex00-normal.png', legacyPath: 'assets/Ex00-normal.png', placeholder: 'assets/portrait.svg', alt: '一位非人少女的抽象肖像，她立在缺月与尖拱下。' },
        variant: { type: 'image', path: 'assets/0/Ex00-blood.png', legacyPath: 'assets/Ex00-blood.png', placeholder: 'assets/portrait-variant.svg', alt: '异常差分。少女肖像和缺月沾有暗红色血迹。' },
      },
      incidentLines: ['……水动了。', '你也是来看我的吗？'],
      notes: [
        '开馆前一晚，我们为这幅肖像挑了很久的位置。',
        '最后，把她挂在了正对入口的那面墙上。这样，您一进门，她就能看见您。',
      ],
      labels: {
        normal: { visitors: 1, condition: '完好', caution: '请勿触摸展品', greeting: '欢迎莅临，雪小姐。' },
        incident: { visitors: 2, condition: '活跃', caution: '请勿让展品触摸您', greeting: '你终于来了' },
      },
    },
  ],
};