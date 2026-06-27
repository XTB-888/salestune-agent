/**
 * SalesTune Agent — ECharts 图表逻辑
 * 依赖: echarts.min.js (已在主文件中加载)
 */

(function () {
  'use strict';

  /* ── 通用配色 ── */
  var ACCENT  = '#3b82f6';
  var ACCENT2 = '#f59e0b';
  var TEAL    = '#14b8a6';
  var ROSE    = '#f43f5e';
  var MUTED   = '#94a3b8';
  var BG2     = '#111827';
  var RULE    = '#1e293b';

  /* ── 工具：安全获取 DOM ── */
  function getEl(id) {
    var el = document.getElementById(id);
    if (!el) return null;
    return el;
  }

  /* ── 工具：初始化 ECharts 实例 ── */
  function initChart(id, title) {
    var el = getEl(id);
    if (!el || typeof echarts === 'undefined') return null;
    var chart = echarts.init(el, null, { renderer: 'canvas' });
    chart._elId = id;
    chart._title = title || el.getAttribute('title') || '';
    return chart;
  }

  /* ══════════════════════════════════════════════════
     飞轮效果雷达图
     ══════════════════════════════════════════════════ */
  function renderFlywheelRadar() {
    var chart = initChart('chart-flywheel', '飞轮效果雷达图');
    if (!chart) return;

    var option = {
      backgroundColor: 'transparent',
      legend: {
        data: ['初期上线', '运营 3 个月', '运营 6 个月'],
        bottom: 8,
        textStyle: { color: MUTED, fontSize: 12, fontFamily: 'InstrumentSans, sans-serif' },
        itemWidth: 14,
        itemHeight: 8,
        itemGap: 20
      },
      tooltip: {
        trigger: 'item',
        backgroundColor: BG2,
        borderColor: RULE,
        textStyle: { color: '#f1f5f9', fontSize: 12, fontFamily: 'InstrumentSans, sans-serif' }
      },
      radar: {
        indicator: [
          { name: '数据积累', max: 100 },
          { name: '分析深度', max: 100 },
          { name: '调参精度', max: 100 },
          { name: '业务效能', max: 100 }
        ],
        center: ['50%', '46%'],
        radius: '62%',
        shape: 'polygon',
        splitNumber: 4,
        axisName: {
          color: MUTED,
          fontSize: 13,
          fontWeight: 700,
          fontFamily: 'InstrumentSans, sans-serif'
        },
        splitLine: {
          lineStyle: { color: RULE }
        },
        splitArea: {
          areaStyle: {
            color: ['rgba(30,41,59,0.25)', 'rgba(30,41,59,0.15)', 'rgba(30,41,59,0.08)', 'transparent']
          }
        },
        axisLine: {
          lineStyle: { color: RULE }
        }
      },
      series: [
        {
          type: 'radar',
          data: [
            {
              value: [25, 30, 20, 35],
              name: '初期上线',
              symbol: 'circle',
              symbolSize: 6,
              lineStyle: { color: MUTED, width: 2 },
              itemStyle: { color: MUTED },
              areaStyle: { color: 'rgba(148,163,184,0.10)' }
            },
            {
              value: [55, 60, 50, 58],
              name: '运营 3 个月',
              symbol: 'circle',
              symbolSize: 6,
              lineStyle: { color: ACCENT2, width: 2 },
              itemStyle: { color: ACCENT2 },
              areaStyle: { color: 'rgba(245,158,11,0.12)' }
            },
            {
              value: [85, 88, 82, 90],
              name: '运营 6 个月',
              symbol: 'circle',
              symbolSize: 6,
              lineStyle: { color: ACCENT, width: 2 },
              itemStyle: { color: ACCENT },
              areaStyle: { color: 'rgba(59,130,246,0.15)' }
            }
          ]
        }
      ]
    };

    chart.setOption(option);

    /* 响应窗口变化 */
    window.addEventListener('resize', function () {
      if (chart && !chart.isDisposed()) chart.resize();
    });
  }

  /* ══════════════════════════════════════════════════
     初始化
     ══════════════════════════════════════════════════ */
  function init() {
    renderFlywheelRadar();
  }

  /* DOM 加载完成后初始化 */
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }

})();
