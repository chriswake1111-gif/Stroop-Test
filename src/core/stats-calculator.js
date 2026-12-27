/**
 * Stats Calculator Module
 * 計算平均反應時間、Stroop 干擾值 (Delta)、正確率與解鎖成就獎牌。
 */

export class StatsCalculator {
  /**
   * 計算單局遊戲數據
   * @param {Array<Object>} records - 答題紀錄陣列 [{ isCorrect, isCongruent, rt }]
   * @returns {Object} 統計結果
   */
  static calculateSessionStats(records) {
    if (!records || records.length === 0) {
      return {
        total: 0,
        correctCount: 0,
        accuracy: 0,
        avgRT: 0,
        congruentAvgRT: 0,
        incongruentAvgRT: 0,
        stroopDelta: 0,
        badge: null
      };
    }

    const total = records.length;
    // 僅統計回答正確且 RT 為有效數字 (>0) 的紀錄
    const correctRecords = records.filter(
      r => r.isCorrect === true && typeof r.rt === 'number' && !isNaN(r.rt) && r.rt > 0
    );
    const correctCount = records.filter(r => r.isCorrect === true).length;
    const accuracy = total > 0 ? Math.round((correctCount / total) * 100) : 0;

    // 僅統計回答正確的反應時間 (ms)
    const allRTs = correctRecords.map(r => r.rt);
    const avgRT = allRTs.length > 0 ? Math.round(allRTs.reduce((a, b) => a + b, 0) / allRTs.length) : 0;

    const congruentRTs = correctRecords.filter(r => r.isCongruent).map(r => r.rt);
    const incongruentRTs = correctRecords.filter(r => !r.isCongruent).map(r => r.rt);

    const congruentAvgRT = congruentRTs.length > 0
      ? Math.round(congruentRTs.reduce((a, b) => a + b, 0) / congruentRTs.length)
      : avgRT;

    const incongruentAvgRT = incongruentRTs.length > 0
      ? Math.round(incongruentRTs.reduce((a, b) => a + b, 0) / incongruentRTs.length)
      : avgRT;

    // Stroop Interference Delta = 衝突題平均 RT - 一致題平均 RT
    const stroopDelta = Math.round(incongruentAvgRT - congruentAvgRT);

    // 成就評估
    const badge = this.evaluateBadge({ accuracy, avgRT, stroopDelta, total });

    return {
      total,
      correctCount,
      accuracy,
      avgRT,
      congruentAvgRT,
      incongruentAvgRT,
      stroopDelta,
      badge
    };
  }

  /**
   * 依據表現頒發成就獎牌
   */
  static evaluateBadge({ accuracy, avgRT, stroopDelta, total }) {
    if (total < 5) return { title: '暖身完成', iconName: 'sparkles', desc: '剛開始練習也很棒，可依照自己的步調慢慢進入狀態。' };

    if (accuracy < 50 || avgRT <= 0) {
      return { title: '放慢步調試試', iconName: 'award', desc: '容易被文字意義帶走是很常見的反應；試著先看清楚顏色再動手，會穩很多。' };
    }
    if (accuracy >= 95 && avgRT <= 450 && stroopDelta <= 50) {
      return { title: '抗干擾大師', iconName: 'crown', desc: '今天在干擾中依然能穩住判斷節奏，表現非常流暢。' };
    }
    if (avgRT <= 420 && accuracy >= 80) {
      return { title: '節奏明快', iconName: 'zap', desc: '反應節奏相當輕快，且同時保有穩定的準確率。' };
    }
    if (accuracy >= 95) {
      return { title: '專注穩定', iconName: 'target', desc: '正確率達 95% 以上，能先確認規則再確實作答。' };
    }
    if (accuracy >= 80 && stroopDelta <= 60 && stroopDelta >= 0) {
      return { title: '從容應對', iconName: 'award', desc: '面對文字與顏色的衝突時，依然能穩住自己的步調。' };
    }

    return { title: '持續累積中', iconName: 'sparkles', desc: '每次短時練習都在幫自己熟悉節奏，若感到吃力可調少時間或分段休息。' };
  }
}
