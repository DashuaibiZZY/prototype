/**
 * 合伙人中心（用户侧）原型交互逻辑
 */
(function () {
    const DATA_VERSION = 'partner-user-52';
    const SOURCE_LABELS = ['自己产生', '直属直客', '合伙人级差'];
    const SOURCE_COLORS = ['#93c5fd', '#3b82f6', '#1e3a8a'];
    const SOURCE_STYLES = [
        { fill: '#93c5fd', opacity: 0.88 },
        { fill: '#3b82f6', opacity: 0.82 },
        { fill: '#1e3a8a', opacity: 0.85 }
    ];
    const ACTIVE_TRADERS_TIP = '交易用户数据每天 UTC+8 0 点更新';
    const TEAM_NET_DEPOSIT_TIP = '团队净入金数据每天 UTC+8 0 点更新';
    const USER_SCALE_TIP = ACTIVE_TRADERS_TIP;
    const PERIOD_SCALE = { '1D': 0.14, '1W': 1, '1M': 4.2, '3M': 12 };
    const LINKS_CHART_POINTS = { '1D': 24, '1W': 7, '1M': 30, '3M': 90 };
    const LINKS_CHART_LABEL_STEP = { '1D': 6, '1W': 1, '1M': 5, '3M': 15 };
    const MY_MAX_RATIO = 70;

    let overviewPeriod = '1W';
    let analyticsPeriod = '1W';
    let analyticsDimTab = 'vol';
    let linksPeriod = '1W';
    let linksPage = 1;
    let linksSearch = '';
    let linksSort = { key: null, dir: 'desc' };
    let subPartnerFilter = 'all';
    let subPartnerSearch = '';
    let subPartnerSort = { key: null, dir: 'desc' };
    let directClientSort = { key: null, dir: 'desc' };
    let activeOverviewTable = 'sub-agent';
    let adjustRatioPartnerId = null;
    let teamTreeExpanded = {};
    let teamTreeModalMasked = false;

    let drillStack = [];
    let drillPeriod = '1W';
    let drillSubFilter = 'all';
    let drillSubSearch = '';
    let drillActiveTable = 'sub-agent';
    let drillSubSort = { key: null, dir: 'desc' };
    let drillClientSort = { key: null, dir: 'desc' };

    let subPartnerPage = 1;
    let directClientPage = 1;
    let drillSubPartnerPage = 1;
    let drillClientPage = 1;
    let settlementPage = 1;
    let settlementDateFilter = '';
    let settlementStatusFilter = 'all';
    let settlementSort = { key: null, dir: 'desc' };
    let commissionDetailDate = '';
    let commissionDetailSelectedUid = '';
    let commissionDetailSummaryPage = 1;
    let commissionTradesModalPage = 1;
    let commissionDetailSearch = '';
    let commissionDetailTypeFilter = 'all';
    let commissionDetailSort = { key: null, dir: 'desc' };

    const mySuperiorInfo = {
        level: 2,
        parentUid: '10085088',
        parentWallet: '0x1a2b...3c4d',
        parentWalletFull: '0x1a2b3c4d5e6f708192a3b4c5d6e7f8091a2b3c4d',
        myRatio: 70
    };

    const myPartnerProfile = {
        uid: '10086000',
        wallet: '0x9f...8a1',
        walletFull: '0x9f8a1b2c3d4e5f60718293a4b5c6d7e8f9012a9f8',
        ratio: 70
    };

    const settlementRecords = [
        { date: '2024-05-23', vol: 0, rebate: 0, status: 'pending' },
        { date: '2024-05-22', vol: 1240000, rebate: 868, status: 'settled' },
        { date: '2024-05-21', vol: 980000, rebate: 686, status: 'settled' },
        { date: '2024-05-20', vol: 86800, rebate: 61, status: 'pending' },
        { date: '2024-05-19', vol: 820000, rebate: 1003, violationDeduction: 342.23, violationReason: '经风控核查，该结算日伞下存在异常刷单交易，按合伙人协议第 8.2 条扣减相应返佣。', status: 'pending' },
        { date: '2024-05-18', vol: 650000, rebate: 455, status: 'settled' },
        { date: '2024-05-17', vol: 420000, rebate: 294, status: 'pending' },
        { date: '2024-05-16', vol: 380000, rebate: 266, status: 'settled' },
        { date: '2024-05-15', vol: 125000, rebate: 88, status: 'settled' },
        { date: '2024-05-14', vol: 290000, rebate: 203, status: 'settled' },
        { date: '2024-05-13', vol: 510000, rebate: 357, status: 'settled' },
        { date: '2024-05-12', vol: 0, rebate: 0, status: 'pending' }
    ];

    const commissionDetailRecords = [
        { date: '2024-05-22', time: '2024-05-22 23:58:12', uid: '10086002', sourceType: '下级', remark: '渠道-小王', vol: 820000, ratio: '级差 10%', rebate: 820 },
        { date: '2024-05-22', time: '2024-05-22 21:14:33', uid: '10086003', sourceType: '下级', remark: '推特KOL-J', vol: 560000, ratio: '级差 20%', rebate: 112 },
        { date: '2024-05-22', time: '2024-05-22 18:42:05', uid: '10086008', sourceType: '直客', remark: '', vol: 128000, ratio: '返佣 70%', rebate: 89.6 },
        { date: '2024-05-22', time: '2024-05-22 16:20:41', uid: '10086009', sourceType: '直客', remark: '', vol: 42500, ratio: '返佣 70%', rebate: 29.75 },
        { date: '2024-05-22', time: '2024-05-22 11:08:19', uid: '10086006', sourceType: '下级', remark: '韩国KOL', vol: 310000, ratio: '级差 25%', rebate: 77.5 },
        { date: '2024-05-21', time: '2024-05-21 22:45:08', uid: '10086002', sourceType: '下级', remark: '渠道-小王', vol: 640000, ratio: '级差 10%', rebate: 640 },
        { date: '2024-05-21', time: '2024-05-21 19:33:27', uid: '10086010', sourceType: '直客', remark: '', vol: 8900, ratio: '返佣 70%', rebate: 6.23 },
        { date: '2024-05-21', time: '2024-05-21 15:12:54', uid: '10086004', sourceType: '下级', remark: '东南亚渠道', vol: 220000, ratio: '级差 15%', rebate: 33 },
        { date: '2024-05-21', time: '2024-05-21 09:55:03', uid: '10086011', sourceType: '直客', remark: '', vol: 256000, ratio: '返佣 70%', rebate: 179.2 },
        { date: '2024-05-20', time: '2024-05-20 20:18:46', uid: '10086003', sourceType: '下级', remark: '推特KOL-J', vol: 180000, ratio: '级差 20%', rebate: 36 },
        { date: '2024-05-20', time: '2024-05-20 17:02:11', uid: '10086008', sourceType: '直客', remark: '', vol: 52000, ratio: '返佣 70%', rebate: 36.4 },
        { date: '2024-05-19', time: '2024-05-19 23:40:22', uid: '10086002', sourceType: '下级', remark: '渠道-小王', vol: 410000, ratio: '级差 10%', rebate: 410 },
        { date: '2024-05-19', time: '2024-05-19 18:26:57', uid: '10086006', sourceType: '下级', remark: '韩国KOL', vol: 520000, ratio: '级差 25%', rebate: 130 },
        { date: '2024-05-19', time: '2024-05-19 14:11:08', uid: '10086009', sourceType: '直客', remark: '', vol: 18500, ratio: '返佣 70%', rebate: 12.95 },
        { date: '2024-05-19', time: '2024-05-19 10:05:33', uid: '10086005', sourceType: '下级', remark: '', vol: 98000, ratio: '级差 15%', rebate: 14.7 },
        { date: '2024-05-18', time: '2024-05-18 21:33:19', uid: '10086002', sourceType: '下级', remark: '渠道-小王', vol: 350000, ratio: '级差 10%', rebate: 350 },
        { date: '2024-05-18', time: '2024-05-18 16:48:42', uid: '10086011', sourceType: '直客', remark: '', vol: 92000, ratio: '返佣 70%', rebate: 64.4 },
        { date: '2024-05-18', time: '2024-05-18 12:22:07', uid: '10086004', sourceType: '下级', remark: '东南亚渠道', vol: 160000, ratio: '级差 15%', rebate: 24 },
        { date: '2024-05-17', time: '2024-05-17 22:10:55', uid: '10086003', sourceType: '下级', remark: '推特KOL-J', vol: 210000, ratio: '级差 20%', rebate: 42 },
        { date: '2024-05-17', time: '2024-05-17 18:55:31', uid: '10086010', sourceType: '直客', remark: '', vol: 12000, ratio: '返佣 70%', rebate: 8.4 },
        { date: '2024-05-17', time: '2024-05-17 13:40:18', uid: '10086006', sourceType: '下级', remark: '韩国KOL', vol: 280000, ratio: '级差 25%', rebate: 70 },
        { date: '2024-05-16', time: '2024-05-16 20:05:44', uid: '10086002', sourceType: '下级', remark: '渠道-小王', vol: 190000, ratio: '级差 10%', rebate: 190 },
        { date: '2024-05-16', time: '2024-05-16 15:33:26', uid: '10086008', sourceType: '直客', remark: '', vol: 76000, ratio: '返佣 70%', rebate: 53.2 },
        { date: '2024-05-15', time: '2024-05-15 19:22:11', uid: '10086004', sourceType: '下级', remark: '东南亚渠道', vol: 88000, ratio: '级差 15%', rebate: 13.2 },
        { date: '2024-05-15', time: '2024-05-15 11:18:09', uid: '10086009', sourceType: '直客', remark: '', vol: 31000, ratio: '返佣 70%', rebate: 21.7 },
        { date: '2024-05-14', time: '2024-05-14 21:44:57', uid: '10086006', sourceType: '下级', remark: '韩国KOL', vol: 420000, ratio: '级差 25%', rebate: 105 },
        { date: '2024-05-14', time: '2024-05-14 17:09:33', uid: '10086011', sourceType: '直客', remark: '', vol: 54000, ratio: '返佣 70%', rebate: 37.8 },
        { date: '2024-05-13', time: '2024-05-13 23:12:08', uid: '10086002', sourceType: '下级', remark: '渠道-小王', vol: 290000, ratio: '级差 10%', rebate: 290 },
        { date: '2024-05-13', time: '2024-05-13 14:56:41', uid: '10086003', sourceType: '下级', remark: '推特KOL-J', vol: 170000, ratio: '级差 20%', rebate: 34 }
    ];

    const commissionUserMeta = {
        '10086002': { wallet: '0x3f...12a', walletFull: '0x3f8a2b1c9d4e5f60718293a4b5c6d7e8f9012a' },
        '10086003': { wallet: '0x8e...55c', walletFull: '0x8e55c4d3b2a1908f7e6d5c4b3a291807f6e5d55c' },
        '10086004': { wallet: '0x2a...9f1', walletFull: '0x2a9f1e8d7c6b5a4938271605948372616059489f1' },
        '10086005': { wallet: '0x5c...882', walletFull: '0x5c8821a0b9c8d7e6f504938271605948372618882' },
        '10086006': { wallet: '0x7b...4c2', walletFull: '0x7b4c2d1e0f9a8b7c6d5e4f3a2b1c0d9e8f7a6b5c4c2' },
        '10086008': { wallet: '0xAb...12cd', walletFull: '0xAb12cd9e8f7a6b5c4d3e2f1a0b9c8d7e6f5a4b12cd' },
        '10086009': { wallet: '0x99...F4d2', walletFull: '0x99F4d2a1b0c9d8e7f6059483726180a9b8c7d6e5' },
        '10086010': { email: 'demo.trader@forx.io' },
        '10086011': { wallet: '0xEf...33aa', walletFull: '0xEf33aa5c4d3e2f1a0b9c8d7e6f5a4b3c2d1e0f33aa' }
    };

    const inviteLinksData = [
        { remark: '預設連結', code: 'E6DL28GX', directCount: 124, subPartnerCount: 42, totalVol: 5200000, totalFee: 5200, rebateIncome: 3640, netDeposit: 420000, isDefault: true },
        { remark: '推特推廣-01', code: 'FORX99A', directCount: 12, subPartnerCount: 0, totalVol: 850000, totalFee: 850, rebateIncome: 595, netDeposit: 62000, isDefault: false },
        { remark: 'YouTube-KOL', code: 'YT2024A', directCount: 56, subPartnerCount: 3, totalVol: 2100000, totalFee: 2100, rebateIncome: 1470, netDeposit: 185000, isDefault: false },
        { remark: 'Discord社群', code: 'DSC001A', directCount: 89, subPartnerCount: 5, totalVol: 1680000, totalFee: 1680, rebateIncome: 1176, netDeposit: 92000, isDefault: false },
        { remark: '亞洲渠道-A', code: 'ASIA01A', directCount: 34, subPartnerCount: 2, totalVol: 980000, totalFee: 980, rebateIncome: 686, netDeposit: 45000, isDefault: false },
        { remark: '歐洲渠道-B', code: 'EUR002A', directCount: 21, subPartnerCount: 1, totalVol: 720000, totalFee: 720, rebateIncome: 504, netDeposit: 38000, isDefault: false },
        { remark: '線下活動-深圳', code: 'SZ2405A', directCount: 45, subPartnerCount: 0, totalVol: 560000, totalFee: 560, rebateIncome: 392, netDeposit: 28000, isDefault: false },
        { remark: '線下活動-新加坡', code: 'SG2406A', directCount: 18, subPartnerCount: 0, totalVol: 430000, totalFee: 430, rebateIncome: 301, netDeposit: 22000, isDefault: false },
        { remark: 'KOL合作-03', code: 'KOL003A', directCount: 67, subPartnerCount: 4, totalVol: 1450000, totalFee: 1450, rebateIncome: 1015, netDeposit: 76000, isDefault: false },
        { remark: '媒體投放-01', code: 'MED001A', directCount: 9, subPartnerCount: 0, totalVol: 320000, totalFee: 320, rebateIncome: 224, netDeposit: 15000, isDefault: false },
        { remark: '媒體投放-02', code: 'MED002A', directCount: 14, subPartnerCount: 0, totalVol: 410000, totalFee: 410, rebateIncome: 287, netDeposit: 19000, isDefault: false },
        { remark: '社群裂變', code: 'VIRAL1A', directCount: 102, subPartnerCount: 6, totalVol: 2890000, totalFee: 2890, rebateIncome: 2023, netDeposit: 156000, isDefault: false }
    ];

    const existingCodesList = inviteLinksData.map(function (r) { return r.code; });

    const subPartnersData = [
        { id: 'sp1', joinDate: '2024-05-12', wallet: '0x3f...12a', walletFull: '0x3f8a2b1c9d4e5f60718293a4b5c6d7e8f9012a', remark: '渠道-小王', ratio: 60, minSubRatio: 45, gap: 10, gapIncome: 1250, totalVol: 12500000, netDeposit: 500000, totalUsers: 3680, activeUsers: 1850, settlementStatus: 'normal', name: '合伙人-小王', hasTeam: true },
        { id: 'sp2', joinDate: '2024-05-10', wallet: '0x8e...55c', walletFull: '0x8e55c4d3b2a1908f7e6d5c4b3a291807f6e5d55c', remark: '推特KOL-J', ratio: 50, minSubRatio: 40, gap: 20, gapIncome: 560, totalVol: 16200000, netDeposit: 820000, totalUsers: 850, activeUsers: 120, settlementStatus: 'normal', name: 'KOL-J', hasTeam: true },
        { id: 'sp3', joinDate: '2024-05-08', wallet: '0x5c...882', walletFull: '0x5c8821a0b9c8d7e6f504938271605948372618882', remark: '', ratio: 55, minSubRatio: 40, gap: 15, gapIncome: 320, totalVol: 2100000, netDeposit: -120000, totalUsers: 12, activeUsers: 0, settlementStatus: 'frozen', name: '合伙人-C', hasTeam: true },
        { id: 'sp4', joinDate: '2024-05-05', wallet: '0x2a...9f1', walletFull: '0x2a9f1e8d7c6b5a4938271605948372616059489f1', remark: '東南亞渠道', ratio: 55, minSubRatio: 40, gap: 15, gapIncome: 890, totalVol: 8900000, netDeposit: 320000, totalUsers: 620, activeUsers: 180, settlementStatus: 'normal', name: '东南亚渠道', hasTeam: true },
        { id: 'sp5', joinDate: '2024-04-28', wallet: '0x7b...4c2', walletFull: '0x7b4c2d1e0f9a8b7c6d5e4f3a2b1c0d9e8f7a6b5c4c2', remark: '韓國KOL', ratio: 45, minSubRatio: 30, gap: 25, gapIncome: 2100, totalVol: 22400000, netDeposit: 980000, totalUsers: 1580, activeUsers: 510, settlementStatus: 'normal', name: '韩国KOL', hasTeam: true },
        { id: 'sp6', joinDate: '2024-04-22', wallet: '0x6a...3b1', walletFull: '0x6a3b1c2d3e4f5061728394a5b6c7d8e9f0a1b2c3', remark: '北美社群', ratio: 50, minSubRatio: 35, gap: 20, gapIncome: 980, totalVol: 11800000, netDeposit: 410000, totalUsers: 720, activeUsers: 290, settlementStatus: 'normal', name: '北美社群', hasTeam: true },
        { id: 'sp7', joinDate: '2024-04-18', wallet: '0x5b...2c0', walletFull: '0x5b2c0d1e2f3a4b5c6d7e8f9a0b1c2d3e4f5a6b', remark: 'TG 频道', ratio: 48, minSubRatio: 38, gap: 18, gapIncome: 640, totalVol: 9200000, netDeposit: 280000, totalUsers: 540, activeUsers: 165, settlementStatus: 'normal', name: 'TG渠道', hasTeam: true },
        { id: 'sp8', joinDate: '2024-04-12', wallet: '0x4c...1d9', walletFull: '0x4c1d9e0f1a2b3c4d5e6f708192a3b4c5d6e7f8', remark: '线下沙龙', ratio: 52, minSubRatio: 40, gap: 12, gapIncome: 420, totalVol: 6800000, netDeposit: 195000, totalUsers: 380, activeUsers: 142, settlementStatus: 'normal', name: '线下沙龙', hasTeam: true },
        { id: 'sp9', joinDate: '2024-04-05', wallet: '0x3d...0e8', walletFull: '0x3d0e8f9a0b1c2d3e4f5061728394a5b6c7d8e9f0', remark: '二级孵化', ratio: 42, minSubRatio: 32, gap: 10, gapIncome: 310, totalVol: 5200000, netDeposit: 128000, totalUsers: 260, activeUsers: 88, settlementStatus: 'normal', name: '二级孵化', hasTeam: true },
        { id: 'sp10', joinDate: '2024-03-28', wallet: '0x2e...9f7', walletFull: '0x2e9f7a0b1c2d3e4f5061728394a5b6c7d8e9f0a1', remark: '老牌代理', ratio: 58, minSubRatio: 42, gap: 16, gapIncome: 1150, totalVol: 14600000, netDeposit: 560000, totalUsers: 1120, activeUsers: 398, settlementStatus: 'normal', name: '老牌代理', hasTeam: true }
    ];


    const directClientsData = [
        { joinDate: '2024-05-20', wallet: '0x99...F4d2', walletFull: '0x99F4d2a1b0c9d8e7f6059483726180a9b8c7d6e5', totalVol: 42500, totalFee: 42.50, rebate: 29.75, netDeposit: 5200, headcount: 1, activeUsers: 1 },
        { joinDate: '2024-05-18', wallet: '0xAb...12cd', walletFull: '0xAb12cd9e8f7a6b5c4d3e2f1a0b9c8d7e6f5a4b12cd', totalVol: 128000, totalFee: 128.00, rebate: 89.60, netDeposit: 15000, headcount: 1, activeUsers: 1 },
        { joinDate: '2024-05-15', email: 'demo.trader@forx.io', totalVol: 8900, totalFee: 8.90, rebate: 6.23, netDeposit: -1200, headcount: 1, activeUsers: 0 },
        { joinDate: '2024-05-12', wallet: '0xEf...33aa', walletFull: '0xEf33aa5c4d3e2f1a0b9c8d7e6f5a4b3c2d1e0f33aa', totalVol: 256000, totalFee: 256.00, rebate: 179.20, netDeposit: 32000, headcount: 1, activeUsers: 1 },
        { joinDate: '2024-05-11', wallet: '0xCc...88ff', walletFull: '0xCc88ffa1b2c3d4e5f60718293a4b5c6d7e8f901122', totalVol: 67200, totalFee: 67.20, rebate: 47.04, netDeposit: 8800, headcount: 1, activeUsers: 1 },
        { joinDate: '2024-05-09', wallet: '0xDd...77ee', walletFull: '0xDd77eea1b2c3d4e5f60718293a4b5c6d7e8f901133', totalVol: 198500, totalFee: 198.50, rebate: 138.95, netDeposit: 24000, headcount: 1, activeUsers: 1 },
        { joinDate: '2024-05-07', wallet: '0xFe...66dd', walletFull: '0xFe66dda1b2c3d4e5f60718293a4b5c6d7e8f901144', totalVol: 31500, totalFee: 31.50, rebate: 22.05, netDeposit: 4100, headcount: 1, activeUsers: 1 },
        { joinDate: '2024-05-06', wallet: '0x12...55cc', walletFull: '0x1255cca1b2c3d4e5f60718293a4b5c6d7e8f901155', totalVol: 14200, totalFee: 14.20, rebate: 9.94, netDeposit: 1800, headcount: 1, activeUsers: 0 }
    ];

    const drillTeams = {
        sp1: {
            name: '合伙人-小王',
            label: '渠道-小王',
            wallet: '0x3f...12a',
            walletFull: '0x3f8a2b1c9d4e5f60718293a4b5c6d7e8f9012a',
            joinDate: '2024-05-12',
            ratio: 60,
            superiorLevel: 2,
            superiorWallet: myPartnerProfile.wallet,
            superiorWalletFull: myPartnerProfile.walletFull,
            overview: { teamVol: 12500000, totalRebate: 13000, selfRebate: 200, directRebate: 1200, gapRebate: 11600, teamNetDeposit: 524000, totalUsers: 3680, activeUsers: 1850 },
            abnormalText: null,
            subPartners: [
                { id: 'sp1_a', joinDate: '2024-05-11', wallet: '0x4a...b21', walletFull: '0x4ab21c32d54e67f8091a2b3c4d5e6f70891a2b21', ratio: 45, gap: 15, gapIncome: 420, totalVol: 4200000, netDeposit: 180000, totalUsers: 920, activeUsers: 310, settlementStatus: 'normal', name: '二级-KOL', hasTeam: true },
                { id: 'sp1_b', joinDate: '2024-05-09', wallet: '0x9c...a12', walletFull: '0x9ca12b34c56d78e90f1234567890abcdef9ca12', ratio: 50, gap: 10, gapIncome: 120, totalVol: 3100000, netDeposit: 95000, totalUsers: 480, activeUsers: 85, settlementStatus: 'normal', name: '下级-X', hasTeam: true },
            ],
            directClients: [
                { joinDate: '2024-05-19', wallet: '0x11...aa01', walletFull: '0x11aa01bb02cc03dd04ee05ff06gg07hh08ii01', totalVol: 52000, totalFee: 52.00, rebate: 36.40, netDeposit: 8000 },
                { joinDate: '2024-05-16', wallet: '0x22...bb02', walletFull: '0x22bb02cc03dd04ee05ff06gg07hh08ii09jj02', totalVol: 18500, totalFee: 18.50, rebate: 12.95, netDeposit: 2200 }
            ]
        },
        sp1_a: {
            name: '二级-KOL',
            label: '二级-KOL',
            wallet: '0x4a...b21',
            walletFull: '0x4ab21c32d54e67f8091a2b3c4d5e6f70891a2b21',
            joinDate: '2024-05-11',
            ratio: 45,
            superiorLevel: 3,
            superiorWallet: '0x3f...12a',
            superiorWalletFull: '0x3f8a2b1c9d4e5f60718293a4b5c6d7e8f9012a',
            overview: { teamVol: 4200000, totalRebate: 3200, selfRebate: 80, directRebate: 400, gapRebate: 2320, teamNetDeposit: 180000, totalUsers: 920, activeUsers: 310 },
            abnormalText: null,
            subPartners: [
                { id: 'sp1_a_x', joinDate: '2024-05-07', wallet: '0x5b...c32', walletFull: '0x5bc32d43e54f60718293a4b5c6d7e8f9012a3b4c32', ratio: 35, gap: 10, gapIncome: 180, totalVol: 980000, netDeposit: 42000, totalUsers: 210, activeUsers: 68, settlementStatus: 'normal', name: '三级渠道', hasTeam: false }
            ],
            directClients: [
                { joinDate: '2024-05-14', wallet: '0x33...cc03', walletFull: '0x33cc03dd04ee05ff06gg07hh08ii09jj10kk03', totalVol: 31000, totalFee: 31.00, rebate: 21.70, netDeposit: 4500 }
            ]
        },
        sp2: {
            name: 'KOL-J',
            label: '推特KOL-J',
            wallet: '0x8e...55c',
            walletFull: '0x8e55c4d3b2a1908f7e6d5c4b3a291807f6e5d55c',
            joinDate: '2024-05-10',
            ratio: 50,
            superiorLevel: 2,
            superiorWallet: myPartnerProfile.wallet,
            superiorWalletFull: myPartnerProfile.walletFull,
            overview: { teamVol: 16200000, totalRebate: 8400, selfRebate: 150, directRebate: 900, gapRebate: 6650, teamNetDeposit: 820000, totalUsers: 850, activeUsers: 120 },
            abnormalText: null,
            subPartners: [
                { id: 'sp2_a', joinDate: '2024-05-06', wallet: '0xBc...4431', walletFull: '0xBc4431a2098f7e6d5c4b3a291807f6e5d4c3b4431', ratio: 40, gap: 10, gapIncome: 0, totalVol: 5200000, netDeposit: 210000, totalUsers: 380, activeUsers: 55, settlementStatus: 'normal', name: '下级-A', hasTeam: false }
            ],
            directClients: [
                { joinDate: '2024-05-13', wallet: '0x44...dd04', walletFull: '0x44dd04ee05ff06gg07hh08ii09jj10kk11ll04', totalVol: 72000, totalFee: 72.00, rebate: 50.40, netDeposit: 9800 }
            ]
        },
        sp4: {
            name: '东南亚渠道',
            label: '東南亞渠道',
            wallet: '0x2a...9f1',
            walletFull: '0x2a9f1e8d7c6b5a4938271605948372616059489f1',
            joinDate: '2024-05-05',
            ratio: 55,
            superiorLevel: 2,
            superiorWallet: myPartnerProfile.wallet,
            superiorWalletFull: myPartnerProfile.walletFull,
            overview: { teamVol: 8900000, totalRebate: 5200, selfRebate: 120, directRebate: 680, gapRebate: 4000, teamNetDeposit: 320000, totalUsers: 620, activeUsers: 180 },
            abnormalText: null,
            subPartners: [],
            directClients: [
                { joinDate: '2024-05-17', wallet: '0x55...ee05', walletFull: '0x55ee05ff06gg07hh08ii09jj10kk11ll12mm05', totalVol: 44000, totalFee: 44.00, rebate: 30.80, netDeposit: 5600 },
                { joinDate: '2024-05-11', wallet: '0x66...ff06', walletFull: '0x66ff06gg07hh08ii09jj10kk11ll12mm13nn06', totalVol: 22000, totalFee: 22.00, rebate: 15.40, netDeposit: 3100 }
            ]
        },
        sp5: {
            name: '韩国KOL',
            label: '韓國KOL',
            wallet: '0x7b...4c2',
            walletFull: '0x7b4c2d1e0f9a8b7c6d5e4f3a2b1c0d9e8f7a6b5c4c2',
            joinDate: '2024-04-28',
            ratio: 45,
            superiorLevel: 2,
            superiorWallet: myPartnerProfile.wallet,
            superiorWalletFull: myPartnerProfile.walletFull,
            overview: { teamVol: 22400000, totalRebate: 11200, selfRebate: 280, directRebate: 1400, gapRebate: 9520, teamNetDeposit: 980000, totalUsers: 1580, activeUsers: 510 },
            abnormalText: null,
            subPartners: [
                { id: 'sp5_a', joinDate: '2024-04-20', wallet: '0x88...0d3', walletFull: '0x880d3e4f5a6b7c8d9e0f1a2b3c4d5e6f70880d3', ratio: 35, gap: 10, gapIncome: 520, totalVol: 6800000, netDeposit: 290000, totalUsers: 420, activeUsers: 140, settlementStatus: 'normal', name: '韩国下级', hasTeam: false }
            ],
            directClients: [
                { joinDate: '2024-05-08', wallet: '0x77...gg07', walletFull: '0x77gg07hh08ii09jj10kk11ll12mm13nn14oo07', totalVol: 98000, totalFee: 98.00, rebate: 68.60, netDeposit: 12000 }
            ]
        },
        sp3: {
            name: '异常合伙人',
            label: '异常合伙人',
            wallet: '0x5c...882',
            walletFull: '0x5c8821a0b9c8d7e6f504938271605948372618882',
            joinDate: '2024-05-08',
            ratio: 75,
            superiorLevel: 2,
            superiorWallet: myPartnerProfile.wallet,
            superiorWalletFull: myPartnerProfile.walletFull,
            overview: { teamVol: 2100000, totalRebate: 0, selfRebate: 0, directRebate: 0, gapRebate: 0, teamNetDeposit: -120000, totalUsers: 12, activeUsers: 0 },
            abnormalText: null,
            subPartners: [],
            directClients: [
                { joinDate: '2024-05-07', wallet: '0xaa...0011', walletFull: '0xaa0011bb22cc33dd44ee55ff66778899aa0011', totalVol: 15000, totalFee: 15.00, rebate: 0, netDeposit: -800 }
            ]
        }
    };

    (function bootstrapPartnerUserUids() {
        let seq = 10086001;
        function ensure(row) {
            if (row && !row.uid) row.uid = String(seq++);
        }
        function walk(arr) {
            if (!arr) return;
            arr.forEach(function (row) {
                ensure(row);
                if (row.subPartners) walk(row.subPartners);
                if (row.directClients) walk(row.directClients);
            });
        }
        walk(subPartnersData);
        walk(directClientsData);
        Object.keys(drillTeams).forEach(function (k) {
            const t = drillTeams[k];
            ensure(t);
            walk(t.subPartners);
            walk(t.directClients);
        });
        Object.keys(drillTeams).forEach(function (k) {
            const t = drillTeams[k];
            if (!t || t.superiorLevel <= 1) return;
            if (t.superiorWallet === myPartnerProfile.wallet || t.superiorWalletFull === myPartnerProfile.walletFull) {
                t.superiorUid = myPartnerProfile.uid;
            } else {
                const parent = Object.keys(drillTeams).map(function (pk) { return drillTeams[pk]; }).find(function (p) {
                    return p && (p.wallet === t.superiorWallet || p.walletFull === t.superiorWalletFull);
                });
                if (parent && parent.uid) t.superiorUid = parent.uid;
            }
        });
    })();

    const overviewBase = {
        teamVol: 52450000,
        totalRebate: 13000,
        selfRebate: 200,
        directRebate: 1200,
        gapRebate: 11600,
        selfVol: 420000,
        directClientVol: 890000,
        partnerTeamVol: 51140000,
        teamUsers: 3680,
        selfUsers: 1,
        directClientUsers: 291,
        partnerTeamUsers: 3388,
        activeTraders: 1850,
        selfActiveTraders: 1,
        directClientActiveTraders: 186,
        partnerTeamActiveTraders: 1663,
        teamNetDeposit: 1240000,
        selfNetDeposit: 12000,
        directClientNetDeposit: 86000,
        partnerTeamNetDeposit: 1142000
    };

    /** 团队数据分析 · 较上周期环比 %（原型 mock；团队人数保持正增长，其余可有涨跌） */
    const ANALYTICS_PERIOD_COMPARE = {
        '1D': { vol: -4.2, rebate: -6.8, users: 0.6, activeTraders: -2.1, netDeposit: -11.3 },
        '1W': { vol: 12.4, rebate: -3.5, users: 2.8, activeTraders: -1.2, netDeposit: -4.8 },
        '1M': { vol: -8.6, rebate: -5.2, users: 4.1, activeTraders: 3.6, netDeposit: 6.4 },
        '3M': { vol: 15.2, rebate: 9.8, users: 6.2, activeTraders: -4.5, netDeposit: -9.1 }
    };

    function getAnalyticsCompare(period) {
        return ANALYTICS_PERIOD_COMPARE[period] || ANALYTICS_PERIOD_COMPARE['1W'];
    }

    function fmtCompactMoney(n, opts) {
        opts = opts || {};
        const sign = n < 0 ? -1 : 1;
        const abs = Math.abs(n);
        let str;
        if (abs >= 1e9) str = '$' + (abs / 1e9).toFixed(2) + 'B';
        else if (abs >= 1e6) str = '$' + (abs / 1e6).toFixed(2) + 'M';
        else if (abs >= 1e3) str = '$' + (abs / 1e3).toFixed(2) + 'K';
        else str = '$' + abs.toFixed(2);
        if (sign < 0) str = '-' + str;
        else if (opts.signed && n > 0) str = '+' + str;
        return str;
    }

    function fmtMoney(n, opts) {
        opts = opts || {};
        const abs = Math.abs(n);
        let str;
        if (abs >= 1000) str = '$' + Math.round(n).toLocaleString();
        else str = '$' + n.toFixed(2);
        if (opts.signed && n > 0) str = '+' + str;
        if (opts.signed && n < 0) str = '-' + str.replace('-', '');
        return str;
    }

    function fmtNum(n) {
        return Math.round(n).toLocaleString();
    }

    function feeFromVol(vol) {
        return (vol || 0) * 0.001;
    }

    function rowFee(row, volKey) {
        volKey = volKey || 'totalVol';
        if (row.totalFee != null) return row.totalFee;
        if (row.fee != null) return row.fee;
        return feeFromVol(row[volKey] != null ? row[volKey] : row.vol);
    }

    function esc(s) {
        return String(s || '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;').replace(/'/g, '&#39;');
    }

    function copyText(text, label) {
        if (!text) return;
        if (navigator.clipboard && navigator.clipboard.writeText) {
            navigator.clipboard.writeText(text).then(function () {
                alert((label || '内容') + '已复制');
            }).catch(function () {
                alert('复制失败');
            });
        } else {
            alert('已复制: ' + text);
        }
    }

    function jsEsc(s) {
        return String(s || '').replace(/\\/g, '\\\\').replace(/'/g, "\\'").replace(/\n/g, '\\n');
    }

    function copyChipBtn(text, label) {
        return '<button type="button" class="copy-chip-btn" title="复制" onclick="PartnerCenter.copyText(\'' + jsEsc(text) + '\', \'' + jsEsc(label || '内容') + '\')">📋</button>';
    }

    function userScaleCell(activeUsers, totalUsers) {
        return '<span class="text-gray-900 font-black">' + fmtNum(activeUsers) + ' 交易用户</span>' +
            '<span class="text-[9px] text-gray-400 block font-bold">' + fmtNum(totalUsers) + ' 总用户</span>';
    }

    function sortIconHtml(key, sortState) {
        if (sortState.key !== key) return ' <span class="sort-icon text-gray-300">↕</span>';
        return ' <span class="sort-icon text-blue-600 font-black">' + (sortState.dir === 'asc' ? '↑' : '↓') + '</span>';
    }

    function toggleSort(sortState, key) {
        if (sortState.key === key) sortState.dir = sortState.dir === 'asc' ? 'desc' : 'asc';
        else { sortState.key = key; sortState.dir = 'desc'; }
    }

    function applySort(items, sortState, getters) {
        if (!sortState.key) return items;
        const getter = getters[sortState.key];
        if (!getter) return items;
        const dir = sortState.dir === 'asc' ? 1 : -1;
        return items.slice().sort(function (a, b) {
            return (getter(a) - getter(b)) * dir;
        });
    }

    function slicePage(items, page, perPage) {
        const total = items.length;
        const pages = Math.max(1, Math.ceil(total / perPage));
        const p = Math.max(1, Math.min(page, pages));
        const start = (p - 1) * perPage;
        return { items: items.slice(start, start + perPage), page: p, total: total, pages: pages };
    }

    function buildPaginationHtml(containerId, page, total, perPage, goFnName) {
        const el = document.getElementById(containerId);
        if (!el) return;
        const pages = Math.max(1, Math.ceil(total / perPage) || 1);
        page = total > 0 ? Math.max(1, Math.min(page, pages)) : 1;
        let html = '<div class="flex items-center justify-center gap-1 py-4 border-t border-gray-50 text-[11px]">';
        html += '<button type="button" class="px-2.5 py-1 rounded border border-gray-200 font-bold' + (page <= 1 ? ' opacity-40 pointer-events-none' : '') + '" onclick="' + goFnName + '(' + (page - 1) + ')">&lt;</button>';
        for (let i = 1; i <= pages; i++) {
            const active = i === page;
            html += '<button type="button" class="min-w-[28px] px-2 py-1 rounded border font-bold ' + (active ? 'bg-black text-white border-black' : 'border-gray-200 hover:bg-gray-50') + '" onclick="' + goFnName + '(' + i + ')">' + i + '</button>';
        }
        html += '<button type="button" class="px-2.5 py-1 rounded border border-gray-200 font-bold' + (page >= pages || !total ? ' opacity-40 pointer-events-none' : '') + '" onclick="' + goFnName + '(' + (page + 1) + ')">&gt;</button>';
        html += '</div>';
        el.innerHTML = html;
    }

    function updatePeriodButtons(groupClass, activePeriod) {
        document.querySelectorAll('.' + groupClass).forEach(function (btn) {
            const p = btn.getAttribute('data-period');
            if (p === activePeriod) {
                btn.className = groupClass + ' px-4 py-1 text-[10px] font-bold bg-black text-white rounded-sm shadow-md';
            } else {
                btn.className = groupClass + ' px-4 py-1 text-[10px] font-bold hover:bg-gray-50';
            }
        });
    }

    function updateLinksPeriodButtons() {
        document.querySelectorAll('.links-period-btn').forEach(function (btn) {
            const p = btn.getAttribute('data-period');
            if (p === linksPeriod) {
                btn.className = 'links-period-btn px-3 py-1 text-[10px] font-bold bg-black text-white rounded-sm shadow-md';
            } else {
                btn.className = 'links-period-btn px-3 py-1 text-[10px] font-bold hover:bg-gray-50';
            }
        });
    }

    function createRng(seed) {
        let s = seed % 2147483646;
        if (s <= 0) s += 2147483646;
        return function () {
            s = (s * 16807) % 2147483647;
            return (s - 1) / 2147483646;
        };
    }

    function buildDistributedSeries(total, points, seed) {
        const rnd = createRng(seed);
        const weights = [];
        let sum = 0;
        for (let i = 0; i < points; i++) {
            const wave = 0.55 + Math.sin((i + 1) * 0.65) * 0.22;
            const w = Math.max(0.05, wave + rnd() * 0.35);
            weights.push(w);
            sum += w;
        }
        return weights.map(function (w) { return total * w / sum; });
    }

    function formatLinksChartLabel(period, index, totalPoints) {
        if (period === '1D') {
            return index % LINKS_CHART_LABEL_STEP['1D'] === 0 ? String(index).padStart(2, '0') + ':00' : '';
        }
        if (period === '1W') return 'D' + (index + 1);
        return index % LINKS_CHART_LABEL_STEP[period] === 0 || index === totalPoints - 1 ? String(index + 1) : '';
    }

    function compactAxisMoney(n) {
        const abs = Math.abs(n);
        if (abs >= 1000000) return (n / 1000000).toFixed(1).replace(/\.0$/, '') + 'M';
        if (abs >= 1000) return Math.round(n / 1000) + 'K';
        return Math.round(n).toString();
    }

    function renderSvgLineChart(container, series, period, color, opts) {
        if (!container) return;
        opts = opts || {};
        const points = series.length;
        if (!points) {
            container.innerHTML = '';
            return;
        }
        const W = 400;
        const H = 160;
        const pad = { l: 42, r: 10, t: 10, b: 22 };
        const pw = W - pad.l - pad.r;
        const ph = H - pad.t - pad.b;
        const maxV = Math.max.apply(null, series) * 1.12 || 1;
        const xAt = function (i) { return pad.l + (points <= 1 ? pw / 2 : (i / (points - 1)) * pw); };
        const yAt = function (v) { return pad.t + ph - (v / maxV) * ph; };

        let path = '';
        series.forEach(function (v, i) {
            path += (i ? ' L' : 'M') + xAt(i).toFixed(2) + ',' + yAt(v).toFixed(2);
        });

        let grid = '';
        for (let g = 0; g <= 3; g++) {
            const y = pad.t + (ph * g) / 3;
            const val = maxV * (1 - g / 3);
            grid += '<line x1="' + pad.l + '" y1="' + y.toFixed(1) + '" x2="' + (W - pad.r) + '" y2="' + y.toFixed(1) + '" stroke="#f1f5f9" stroke-width="1"/>';
            const label = opts.useMoneyAxis === false ? fmtNum(Math.round(val)) : compactAxisMoney(val);
            grid += '<text x="' + (pad.l - 6) + '" y="' + (y + 3).toFixed(1) + '" text-anchor="end" fill="#94a3b8" font-size="8" font-weight="700">' + esc(label) + '</text>';
        }

        let labels = '';
        series.forEach(function (_v, i) {
            const text = formatLinksChartLabel(period, i, points);
            if (!text) return;
            labels += '<text x="' + xAt(i).toFixed(1) + '" y="' + (H - 4) + '" text-anchor="middle" fill="#94a3b8" font-size="7" font-weight="700">' + esc(text) + '</text>';
        });

        const fillPath = path + ' L' + xAt(points - 1).toFixed(2) + ',' + (pad.t + ph).toFixed(2) + ' L' + xAt(0).toFixed(2) + ',' + (pad.t + ph).toFixed(2) + ' Z';
        const gradId = opts.gradId || 'links-line-grad';
        container.innerHTML =
            '<svg viewBox="0 0 ' + W + ' ' + H + '" preserveAspectRatio="none" aria-hidden="true">' +
            '<defs><linearGradient id="' + gradId + '" x1="0" y1="0" x2="0" y2="1">' +
            '<stop offset="0%" stop-color="' + color + '" stop-opacity="0.22"/>' +
            '<stop offset="100%" stop-color="' + color + '" stop-opacity="0.02"/>' +
            '</linearGradient></defs>' +
            grid +
            '<path d="' + fillPath + '" fill="url(#' + gradId + ')" stroke="none"/>' +
            '<path d="' + path + '" fill="none" stroke="' + color + '" stroke-width="2" stroke-linejoin="round" stroke-linecap="round"/>' +
            labels +
            '</svg>';
    }

    function computeOverviewScaled(scale, period) {
        const cmp = period ? getAnalyticsCompare(period) : null;
        return {
            vol: overviewBase.teamVol * scale,
            rebate: overviewBase.totalRebate * scale,
            teamUsers: overviewBase.teamUsers,
            activeTraders: Math.round(overviewBase.activeTraders * Math.min(scale, 1.2)),
            selfRebate: overviewBase.selfRebate * scale,
            directRebate: overviewBase.directRebate * scale,
            gapRebate: overviewBase.gapRebate * scale,
            selfVol: overviewBase.selfVol * scale,
            directClientVol: overviewBase.directClientVol * scale,
            partnerTeamVol: overviewBase.partnerTeamVol * scale,
            selfUsers: overviewBase.selfUsers,
            directClientUsers: overviewBase.directClientUsers,
            partnerTeamUsers: overviewBase.partnerTeamUsers,
            selfActiveTraders: overviewBase.selfActiveTraders,
            directClientActiveTraders: Math.round(overviewBase.directClientActiveTraders * Math.min(scale, 1.2)),
            partnerTeamActiveTraders: Math.round(overviewBase.partnerTeamActiveTraders * Math.min(scale, 1.2)),
            net: overviewBase.teamNetDeposit * scale,
            selfNetDeposit: overviewBase.selfNetDeposit * scale,
            directClientNetDeposit: overviewBase.directClientNetDeposit * scale,
            partnerTeamNetDeposit: overviewBase.partnerTeamNetDeposit * scale,
            volChange: cmp ? cmp.vol : 0,
            rebateChange: cmp ? cmp.rebate : 0,
            usersChange: cmp ? cmp.users : 0,
            activeTradersChange: cmp ? cmp.activeTraders : 0,
            netDepositChange: cmp ? cmp.netDeposit : 0
        };
    }

    function sourceTriple(scaled, metric) {
        if (metric === 'vol') {
            return { self: scaled.selfVol, direct: scaled.directClientVol, partner: scaled.partnerTeamVol, total: scaled.vol };
        }
        if (metric === 'rebate') {
            return { self: scaled.selfRebate, direct: scaled.directRebate, partner: scaled.gapRebate, total: scaled.rebate };
        }
        if (metric === 'users') {
            return { self: scaled.selfUsers, direct: scaled.directClientUsers, partner: scaled.partnerTeamUsers, total: scaled.teamUsers };
        }
        if (metric === 'net') {
            return { self: scaled.selfNetDeposit, direct: scaled.directClientNetDeposit, partner: scaled.partnerTeamNetDeposit, total: scaled.net };
        }
        return { self: scaled.selfActiveTraders, direct: scaled.directClientActiveTraders, partner: scaled.partnerTeamActiveTraders, total: scaled.activeTraders };
    }

    function sourceRatios(triple) {
        const total = triple.total || 1;
        return { self: triple.self / total, direct: triple.direct / total, partner: triple.partner / total };
    }

    function prevFromPctChange(current, pctChange) {
        if (!pctChange) return current;
        return current / (1 + pctChange / 100);
    }

    function formatDeltaCompare(current, pctChange, opts) {
        opts = opts || {};
        if (!pctChange) {
            return '<span class="kpi-delta-flat">较上周期持平</span>';
        }
        const delta = current - prevFromPctChange(current, pctChange);
        const cls = delta >= 0 ? 'kpi-delta-up' : 'kpi-delta-down';
        const pctSign = pctChange >= 0 ? '+' : '';
        let deltaText;
        if (opts.kind === 'count') {
            deltaText = (delta >= 0 ? '+' : '') + Math.round(delta).toLocaleString();
        } else if (opts.compact) {
            deltaText = fmtCompactMoney(delta, opts.signed ? { signed: true } : {});
        } else {
            deltaText = (delta >= 0 ? '+' : '-') + fmtMoney(Math.abs(delta));
        }
        return '<span class="' + cls + '">' + deltaText + ' (' + pctSign + pctChange.toFixed(1) + '%) vs 上周期</span>';
    }

    function buildSignedDistributedSeries(total, points, seed) {
        const rnd = createRng(seed);
        const raw = [];
        let sum = 0;
        for (let i = 0; i < points; i++) {
            const wave = Math.sin((i + 1) * 0.55) * 0.35;
            const v = wave + (rnd() - 0.48) * 1.4;
            raw.push(v);
            sum += v;
        }
        if (Math.abs(sum) < 0.001) sum = sum >= 0 ? 1 : -1;
        const scale = total / sum;
        return raw.map(function (v) { return v * scale; });
    }

    function buildSignedYAxisLabels(minV, maxV, useMoneyAxis) {
        const labels = [];
        for (let g = 0; g <= 3; g++) {
            const val = maxV - (maxV - minV) * (g / 3);
            labels.push(useMoneyAxis ? compactAxisMoney(val) : fmtNum(Math.round(val)));
        }
        return labels;
    }

    function renderAnalyticsMultiLineChart(container, lineSeries, lineColors, period, useMoneyAxis) {
        if (!container) return;
        const points = lineSeries[0] ? lineSeries[0].length : 0;
        if (!points) {
            container.innerHTML = '';
            return;
        }
        const W = 400;
        const H = 160;
        const pad = { l: 8, r: 10, t: 10, b: 22 };
        const pw = W - pad.l - pad.r;
        const ph = H - pad.t - pad.b;
        let minV = 0;
        let maxV = 0;
        lineSeries.forEach(function (series) {
            series.forEach(function (v) {
                if (v < minV) minV = v;
                if (v > maxV) maxV = v;
            });
        });
        const span = maxV - minV || 1;
        minV -= span * 0.12;
        maxV += span * 0.12;
        if (minV > 0) minV = 0;
        if (maxV < 0) maxV = 0;

        const xAt = function (i) { return pad.l + (points <= 1 ? pw / 2 : (i / (points - 1)) * pw); };
        const yAt = function (v) { return pad.t + ph - ((v - minV) / (maxV - minV || 1)) * ph; };

        let grid = '';
        for (let g = 0; g <= 3; g++) {
            const y = pad.t + (ph * g) / 3;
            grid += '<line x1="' + pad.l + '" y1="' + y.toFixed(1) + '" x2="' + (W - pad.r) + '" y2="' + y.toFixed(1) + '" stroke="#f1f5f9" stroke-width="1"/>';
        }
        if (minV < 0 && maxV > 0) {
            const zeroY = yAt(0);
            grid += '<line x1="' + pad.l + '" y1="' + zeroY.toFixed(1) + '" x2="' + (W - pad.r) + '" y2="' + zeroY.toFixed(1) + '" stroke="#cbd5e1" stroke-width="1" stroke-dasharray="3 3"/>';
        }

        let labels = '';
        for (let i = 0; i < points; i++) {
            const text = formatLinksChartLabel(period, i, points);
            if (!text) continue;
            labels += '<text x="' + xAt(i).toFixed(1) + '" y="' + (H - 4) + '" text-anchor="middle" fill="#94a3b8" font-size="7" font-weight="700">' + esc(text) + '</text>';
        }

        let lines = '';
        lineSeries.forEach(function (series, idx) {
            const color = lineColors[idx] || '#3b82f6';
            let path = '';
            series.forEach(function (v, i) {
                path += (i ? ' L' : 'M') + xAt(i).toFixed(2) + ',' + yAt(v).toFixed(2);
            });
            lines += '<path d="' + path + '" fill="none" stroke="' + color + '" stroke-width="2" stroke-linejoin="round" stroke-linecap="round"/>';
        });

        const yAxisHtml = buildSignedYAxisLabels(minV, maxV, useMoneyAxis).map(function (label) {
            return '<span>' + esc(label) + '</span>';
        }).join('');

        const svgHtml =
            '<svg viewBox="0 0 ' + W + ' ' + H + '" preserveAspectRatio="none" aria-hidden="true">' +
            grid + lines + labels + '</svg>';

        container.innerHTML =
            '<div class="analytics-chart-shell">' +
            '<div class="analytics-chart-y-axis">' + yAxisHtml + '</div>' +
            svgHtml +
            '</div>';
    }

    function renderNetSourceLineChart(container, triple, period, seed) {
        const pointCount = LINKS_CHART_POINTS[period] || 7;
        const selfSeries = buildSignedDistributedSeries(triple.self, pointCount, seed);
        const directSeries = buildSignedDistributedSeries(triple.direct, pointCount, seed + 11);
        const partnerSeries = buildSignedDistributedSeries(triple.partner, pointCount, seed + 23);
        renderAnalyticsMultiLineChart(container, [selfSeries, directSeries, partnerSeries], SOURCE_COLORS, period, true);
    }

    function buildYAxisLabels(maxV, useMoneyAxis) {
        const labels = [];
        for (let g = 0; g <= 3; g++) {
            const val = maxV * (1 - g / 3);
            labels.push(useMoneyAxis ? compactAxisMoney(val) : fmtNum(Math.round(val)));
        }
        return labels;
    }

    function renderAnalyticsStackedAreaChart(container, layerSeries, period, layerStyles, useMoneyAxis) {
        if (!container) return;
        const points = layerSeries[0] ? layerSeries[0].length : 0;
        if (!points) {
            container.innerHTML = '';
            return;
        }
        const W = 400;
        const H = 160;
        const pad = { l: 8, r: 10, t: 10, b: 22 };
        const pw = W - pad.l - pad.r;
        const ph = H - pad.t - pad.b;
        const totals = [];
        for (let i = 0; i < points; i++) {
            let sum = 0;
            layerSeries.forEach(function (series) { sum += series[i]; });
            totals.push(sum);
        }
        const maxV = Math.max.apply(null, totals) * 1.12 || 1;
        const xAt = function (i) { return pad.l + (points <= 1 ? pw / 2 : (i / (points - 1)) * pw); };
        const yAt = function (v) { return pad.t + ph - (v / maxV) * ph; };

        function areaPath(bottom, top) {
            let d = 'M' + xAt(0).toFixed(2) + ',' + yAt(bottom[0]).toFixed(2);
            for (let i = 1; i < points; i++) d += ' L' + xAt(i).toFixed(2) + ',' + yAt(bottom[i]).toFixed(2);
            for (let i = points - 1; i >= 0; i--) d += ' L' + xAt(i).toFixed(2) + ',' + yAt(top[i]).toFixed(2);
            return d + ' Z';
        }

        const cumul = [];
        layerSeries.forEach(function (_series, layerIdx) {
            const bottom = layerIdx === 0 ? Array(points).fill(0) : cumul[layerIdx - 1].slice();
            const top = bottom.map(function (b, i) { return b + layerSeries[layerIdx][i]; });
            cumul.push(top);
        });

        let grid = '';
        for (let g = 0; g <= 3; g++) {
            const y = pad.t + (ph * g) / 3;
            grid += '<line x1="' + pad.l + '" y1="' + y.toFixed(1) + '" x2="' + (W - pad.r) + '" y2="' + y.toFixed(1) + '" stroke="#f1f5f9" stroke-width="1"/>';
        }

        let labels = '';
        totals.forEach(function (_v, i) {
            const text = formatLinksChartLabel(period, i, points);
            if (!text) return;
            labels += '<text x="' + xAt(i).toFixed(1) + '" y="' + (H - 4) + '" text-anchor="middle" fill="#94a3b8" font-size="7" font-weight="700">' + esc(text) + '</text>';
        });

        let areas = '';
        layerSeries.forEach(function (_series, layerIdx) {
            const style = layerStyles[layerIdx] || { fill: '#3b82f6', opacity: 0.8 };
            const bottom = layerIdx === 0 ? Array(points).fill(0) : cumul[layerIdx - 1];
            areas += '<path d="' + areaPath(bottom, cumul[layerIdx]) + '" fill="' + style.fill + '" fill-opacity="' + (style.opacity || 0.8) + '"/>';
        });

        const yAxisHtml = buildYAxisLabels(maxV, useMoneyAxis).map(function (label) {
            return '<span>' + esc(label) + '</span>';
        }).join('');

        const svgHtml =
            '<svg viewBox="0 0 ' + W + ' ' + H + '" preserveAspectRatio="none" aria-hidden="true">' +
            grid + areas + labels + '</svg>';

        container.innerHTML =
            '<div class="analytics-chart-shell">' +
            '<div class="analytics-chart-y-axis">' + yAxisHtml + '</div>' +
            svgHtml +
            '</div>';
    }

    function renderSvgStackedAreaChart(container, layerSeries, period, layerStyles, useMoneyAxis) {
        if (!container) return;
        const points = layerSeries[0] ? layerSeries[0].length : 0;
        if (!points) {
            container.innerHTML = '';
            return;
        }
        const W = 400;
        const H = 160;
        const pad = { l: 42, r: 10, t: 10, b: 22 };
        const pw = W - pad.l - pad.r;
        const ph = H - pad.t - pad.b;
        const totals = [];
        for (let i = 0; i < points; i++) {
            let sum = 0;
            layerSeries.forEach(function (series) { sum += series[i]; });
            totals.push(sum);
        }
        const maxV = Math.max.apply(null, totals) * 1.12 || 1;
        const xAt = function (i) { return pad.l + (points <= 1 ? pw / 2 : (i / (points - 1)) * pw); };
        const yAt = function (v) { return pad.t + ph - (v / maxV) * ph; };

        function areaPath(bottom, top) {
            let d = 'M' + xAt(0).toFixed(2) + ',' + yAt(bottom[0]).toFixed(2);
            for (let i = 1; i < points; i++) d += ' L' + xAt(i).toFixed(2) + ',' + yAt(bottom[i]).toFixed(2);
            for (let i = points - 1; i >= 0; i--) d += ' L' + xAt(i).toFixed(2) + ',' + yAt(top[i]).toFixed(2);
            return d + ' Z';
        }

        const cumul = [];
        layerSeries.forEach(function (_series, layerIdx) {
            const bottom = layerIdx === 0 ? Array(points).fill(0) : cumul[layerIdx - 1].slice();
            const top = bottom.map(function (b, i) { return b + layerSeries[layerIdx][i]; });
            cumul.push(top);
        });

        let grid = '';
        for (let g = 0; g <= 3; g++) {
            const y = pad.t + (ph * g) / 3;
            const val = maxV * (1 - g / 3);
            grid += '<line x1="' + pad.l + '" y1="' + y.toFixed(1) + '" x2="' + (W - pad.r) + '" y2="' + y.toFixed(1) + '" stroke="#f1f5f9" stroke-width="1"/>';
            grid += '<text x="' + (pad.l - 6) + '" y="' + (y + 3).toFixed(1) + '" text-anchor="end" fill="#94a3b8" font-size="8" font-weight="700">' +
                esc(useMoneyAxis ? compactAxisMoney(val) : fmtNum(Math.round(val))) + '</text>';
        }

        let labels = '';
        totals.forEach(function (_v, i) {
            const text = formatLinksChartLabel(period, i, points);
            if (!text) return;
            labels += '<text x="' + xAt(i).toFixed(1) + '" y="' + (H - 4) + '" text-anchor="middle" fill="#94a3b8" font-size="7" font-weight="700">' + esc(text) + '</text>';
        });

        let areas = '';
        layerSeries.forEach(function (_series, layerIdx) {
            const style = layerStyles[layerIdx] || { fill: '#3b82f6', opacity: 0.8 };
            const bottom = layerIdx === 0 ? Array(points).fill(0) : cumul[layerIdx - 1];
            areas += '<path d="' + areaPath(bottom, cumul[layerIdx]) + '" fill="' + style.fill + '" fill-opacity="' + (style.opacity || 0.8) + '"/>';
        });

        container.innerHTML =
            '<svg viewBox="0 0 ' + W + ' ' + H + '" preserveAspectRatio="none" aria-hidden="true">' +
            grid + areas + labels + '</svg>';
    }

    function renderSvgStackedSourceChart(container, triple, period, seed, useMoneyAxis) {
        const ratios = sourceRatios(triple);
        const pointCount = LINKS_CHART_POINTS[period] || 7;
        const totalSeries = buildDistributedSeries(triple.total, pointCount, seed);
        const selfSeries = totalSeries.map(function (v) { return v * ratios.self; });
        const directSeries = totalSeries.map(function (v) { return v * ratios.direct; });
        const partnerSeries = totalSeries.map(function (v) { return v * ratios.partner; });
        renderAnalyticsStackedAreaChart(container, [selfSeries, directSeries, partnerSeries], period, SOURCE_STYLES, useMoneyAxis);
    }

    function renderSourceLegend(className) {
        document.querySelectorAll('.' + className).forEach(function (el) {
            el.innerHTML = SOURCE_LABELS.map(function (label, i) {
                return '<span><i style="background:' + SOURCE_COLORS[i] + '"></i>' + label + '</span>';
            }).join('');
        });
    }

    function formatMetricValue(metric, value, opts) {
        if (metric === 'vol' || metric === 'net') return fmtCompactMoney(value, opts);
        if (metric === 'rebate') return fmtMoney(value, opts);
        return fmtNum(value);
    }

    const ANALYTICS_METRICS = [
        { key: 'vol', label: '团队交易额' },
        { key: 'rebate', label: '返佣收入' },
        { key: 'users', label: '团队人数' },
        { key: 'traders', label: '团队交易人数' },
        { key: 'net', label: '团队净入金' }
    ];

    function renderAnalyticsDimHint() {
        const row = document.getElementById('analytics-dim-hint-row');
        const textEl = document.getElementById('analytics-dim-hint-text');
        if (!row || !textEl) return;
        if (analyticsDimTab === 'traders') {
            row.classList.remove('hidden');
            textEl.textContent = ACTIVE_TRADERS_TIP;
        } else if (analyticsDimTab === 'net') {
            row.classList.remove('hidden');
            textEl.textContent = TEAM_NET_DEPOSIT_TIP;
        } else {
            row.classList.add('hidden');
            textEl.textContent = '';
        }
    }

    function renderAnalyticsDimTabs() {
        document.querySelectorAll('.analytics-dim-tab').forEach(function (btn) {
            const tab = btn.getAttribute('data-dim-tab');
            if (tab === analyticsDimTab) btn.className = 'analytics-dim-tab tab-active pb-1';
            else btn.className = 'analytics-dim-tab text-gray-400 font-bold pb-1 hover:text-black';
        });
        ANALYTICS_METRICS.forEach(function (item) {
            const panel = document.getElementById('analytics-dim-panel-' + item.key);
            if (panel) panel.classList.toggle('hidden', analyticsDimTab !== item.key);
        });
        renderAnalyticsDimHint();
    }

    function renderDistributionBlock(containerId, metric, triple) {
        const el = document.getElementById(containerId);
        if (!el) return;
        const ratios = sourceRatios(triple);
        let html = '<p class="text-[10px] font-black text-gray-400 uppercase tracking-widest mb-3">来源分布</p><div class="space-y-3">';
        SOURCE_LABELS.forEach(function (label, i) {
            const key = i === 0 ? 'self' : (i === 1 ? 'direct' : 'partner');
            html += sourceBarRow(label, triple[key], ratios[key], SOURCE_COLORS[i], metric);
        });
        html += '</div>';
        el.innerHTML = html;
    }

    function analyticsPartnerRankCell(row) {
        let html = '<div class="copy-chip"><span class="font-black font-mono text-gray-900">' + esc(row.uid || '—') + '</span>' + copyChipBtn(row.uid || '', 'UID') + '</div>';
        if (row.remark) {
            html += '<div class="copy-chip mt-0.5"><span class="text-[10px] text-gray-400 font-bold">' + esc(row.remark) + '</span>' + copyChipBtn(row.remark, '备注') + '</div>';
        }
        return html;
    }

    function analyticsClientRankCell(row) {
        return '<div class="copy-chip"><span class="font-mono font-black text-gray-900">' + esc(row.uid || '—') + '</span>' + copyChipBtn(row.uid || '', 'UID') + '</div>';
    }

    function renderRankingBlock(containerId, metric, scaled) {
        const el = document.getElementById(containerId);
        if (!el) return;
        const scaleVol = scaled.vol / (overviewBase.teamVol || 1);
        const scaleGap = scaled.gapRebate / (overviewBase.gapRebate || 1);
        const scaleDirectRebate = scaled.directRebate / (overviewBase.directRebate || 1);
        const scaleDirectVol = scaled.directClientVol / (overviewBase.directClientVol || 1);
        const scaleDirectNet = scaled.directClientNetDeposit / (overviewBase.directClientNetDeposit || 1);
        const scalePartnerNet = scaled.partnerTeamNetDeposit / (overviewBase.partnerTeamNetDeposit || 1);

        const rankedSubs = subPartnersData.slice().sort(function (a, b) {
            if (metric === 'rebate') return b.gapIncome - a.gapIncome;
            if (metric === 'users') return b.totalUsers - a.totalUsers;
            if (metric === 'traders') return b.activeUsers - a.activeUsers;
            if (metric === 'net') return b.netDeposit - a.netDeposit;
            return b.totalVol - a.totalVol;
        }).slice(0, 10);

        const excludeClientRank = metric === 'users' || metric === 'traders';
        const rankedClients = excludeClientRank ? [] : directClientsData.slice().sort(function (a, b) {
            if (metric === 'rebate') return b.rebate - a.rebate;
            if (metric === 'net') return b.netDeposit - a.netDeposit;
            return b.totalVol - a.totalVol;
        }).slice(0, 10);

        function partnerMetric(row) {
            if (metric === 'rebate') return fmtMoney(row.gapIncome * scaleGap);
            if (metric === 'users') return fmtNum(row.totalUsers);
            if (metric === 'traders') return fmtNum(row.activeUsers);
            if (metric === 'net') return fmtCompactMoney(row.netDeposit * scalePartnerNet, { signed: true });
            return fmtCompactMoney(row.totalVol * scaleVol);
        }
        function clientMetric(row) {
            if (metric === 'rebate') return fmtMoney(row.rebate * scaleDirectRebate);
            if (metric === 'net') return fmtCompactMoney(row.netDeposit * scaleDirectNet, { signed: true });
            return fmtCompactMoney(row.totalVol * scaleDirectVol);
        }

        const metricLabel = { vol: '交易额', rebate: '返佣', users: '人数', traders: '交易人数', net: '净入金' }[metric];
        const metricHeader = metric === 'traders'
            ? activeTradersHintHtml('交易人数')
            : (metric === 'net' ? teamNetDepositHintHtml('净入金') : metricLabel);

        let subRows = '';
        rankedSubs.forEach(function (row, idx) {
            subRows += '<tr class="hover:bg-gray-50/80"><td class="px-4 py-2.5 font-black text-gray-400">' + (idx + 1) + '</td>' +
                '<td class="px-4 py-2.5">' + analyticsPartnerRankCell(row) + '</td>' +
                '<td class="px-4 py-2.5 font-black text-right">' + partnerMetric(row) + '</td></tr>';
        });
        if (!subRows) {
            subRows = '<tr><td colspan="3" class="px-4 py-3 text-gray-400 font-bold">暂无数据</td></tr>';
        }

        let clientRows = '';
        rankedClients.forEach(function (row, idx) {
            clientRows += '<tr class="hover:bg-gray-50/80"><td class="px-4 py-2.5 font-black text-gray-400">' + (idx + 1) + '</td>' +
                '<td class="px-4 py-2.5">' + analyticsClientRankCell(row) + '</td>' +
                '<td class="px-4 py-2.5 font-black text-right">' + clientMetric(row) + '</td></tr>';
        });
        if (!clientRows) {
            clientRows = '<tr><td colspan="3" class="px-4 py-3 text-gray-400 font-bold">暂无数据</td></tr>';
        }

        if (excludeClientRank) {
            el.innerHTML =
                '<p class="text-[10px] font-black text-gray-400 uppercase tracking-widest mb-3">贡献排行 · Top 10</p>' +
                '<p class="text-[10px] text-gray-400 font-bold mb-3">本维度仅统计下级合伙人伞下人数与交易用户，不展示直客排行。</p>' +
                '<div><p class="text-[10px] font-black text-gray-500 uppercase tracking-widest mb-3">合伙人 · Top 10</p>' +
                '<table class="w-full text-left text-[11px]"><thead class="text-[10px] text-gray-400 font-black uppercase"><tr>' +
                '<th class="pb-2 pr-2">#</th><th class="pb-2">UID / 备注</th><th class="pb-2 text-right">' + metricHeader + '</th></tr></thead><tbody class="divide-y divide-gray-50">' + subRows + '</tbody></table></div>';
            return;
        }

        el.innerHTML =
            '<p class="text-[10px] font-black text-gray-400 uppercase tracking-widest mb-3">贡献排行 · Top 10</p>' +
            '<div class="grid grid-cols-1 lg:grid-cols-2 gap-6">' +
            '<div><p class="text-[10px] font-black text-gray-500 uppercase tracking-widest mb-3">直属直客 · Top 10</p>' +
            '<table class="w-full text-left text-[11px]"><thead class="text-[10px] text-gray-400 font-black uppercase"><tr>' +
            '<th class="pb-2 pr-2">#</th><th class="pb-2">UID</th><th class="pb-2 text-right">' + metricHeader + '</th></tr></thead><tbody class="divide-y divide-gray-50">' + clientRows + '</tbody></table></div>' +
            '<div><p class="text-[10px] font-black text-gray-500 uppercase tracking-widest mb-3">合伙人 · Top 10</p>' +
            '<table class="w-full text-left text-[11px]"><thead class="text-[10px] text-gray-400 font-black uppercase"><tr>' +
            '<th class="pb-2 pr-2">#</th><th class="pb-2">UID / 备注</th><th class="pb-2 text-right">' + metricHeader + '</th></tr></thead><tbody class="divide-y divide-gray-50">' + subRows + '</tbody></table></div>' +
            '</div>';
    }

    function renderAnalyticsTabContent(scaled) {
        const seedMap = { '1D': 71, '1W': 83, '1M': 97, '3M': 113 };
        const seed = seedMap[analyticsPeriod] || 83;
        ANALYTICS_METRICS.forEach(function (item, idx) {
            const metric = item.key;
            const triple = sourceTriple(scaled, metric);
            const useMoney = metric === 'vol' || metric === 'rebate' || metric === 'net';
            if (metric === 'net') {
                renderNetSourceLineChart(
                    document.getElementById('analytics-chart-' + metric),
                    triple,
                    analyticsPeriod,
                    seed + idx * 17
                );
            } else {
                renderSvgStackedSourceChart(
                    document.getElementById('analytics-chart-' + metric),
                    triple,
                    analyticsPeriod,
                    seed + idx * 17,
                    useMoney
                );
            }
            renderDistributionBlock('analytics-dist-' + metric, metric, triple);
            renderRankingBlock('analytics-rank-' + metric, metric, scaled);
            renderSourceLegend('analytics-legend-' + metric);
        });
        renderAnalyticsDimTabs();
    }

    function sourceBarRow(label, value, ratio, color, metric) {
        const pct = Math.round(ratio * 100);
        return '<div><div class="flex justify-between text-[11px] mb-1"><span class="font-bold text-gray-700">' + esc(label) + '</span>' +
            '<span class="font-black text-gray-900">' + formatMetricValue(metric, value) + ' <span class="text-gray-400 font-bold">(' + pct + '%)</span></span></div>' +
            '<div class="h-2 bg-gray-100 rounded-sm overflow-hidden"><div class="h-full rounded-sm" style="width:' + pct + '%;background:' + color + '"></div></div></div>';
    }

    function findSubPartner(id) {
        return subPartnersData.find(function (r) { return r.id === id; });
    }

    function currentDrillId() {
        return drillStack.length ? drillStack[drillStack.length - 1] : null;
    }

    function currentDrillTeam() {
        const id = currentDrillId();
        return id ? drillTeams[id] : null;
    }

    function renderOverview() {
        const scale = PERIOD_SCALE[overviewPeriod] || 1;
        const scaled = computeOverviewScaled(scale);

        const set = function (id, text) {
            const el = document.getElementById(id);
            if (el) el.textContent = text;
        };

        set('overview-team-vol', fmtCompactMoney(scaled.vol));
        set('overview-self-vol', fmtCompactMoney(scaled.selfVol));
        set('overview-direct-vol', fmtCompactMoney(scaled.directClientVol));
        set('overview-partner-vol', fmtCompactMoney(scaled.partnerTeamVol));

        set('overview-total-rebate', fmtMoney(scaled.rebate));
        set('overview-self-rebate', fmtMoney(scaled.selfRebate));
        set('overview-direct-rebate', fmtMoney(scaled.directRebate));
        set('overview-gap-rebate', fmtMoney(scaled.gapRebate));

        set('overview-team-users', fmtNum(scaled.teamUsers));
        set('overview-direct-users', fmtNum(scaled.directClientUsers));
        set('overview-partner-users', fmtNum(scaled.partnerTeamUsers));

        set('overview-active-traders', fmtNum(scaled.activeTraders));
        set('overview-direct-active-traders', fmtNum(scaled.directClientActiveTraders));
        set('overview-partner-active-traders', fmtNum(scaled.partnerTeamActiveTraders));

        const netEl = document.getElementById('overview-team-net');
        if (netEl) {
            netEl.textContent = fmtCompactMoney(scaled.net, { signed: true });
            netEl.className = 'partner-kpi-value ' + (scaled.net >= 0 ? 'text-green-500' : 'text-red-500');
        }
        set('overview-self-net', fmtCompactMoney(scaled.selfNetDeposit, { signed: true }));
        set('overview-direct-net', fmtCompactMoney(scaled.directClientNetDeposit, { signed: true }));
        set('overview-partner-net', fmtCompactMoney(scaled.partnerTeamNetDeposit, { signed: true }));

        updatePeriodButtons('overview-period-btn', overviewPeriod);
        renderMySuperior();
        renderSubPartnersTable({ masked: false });
        renderDirectClientsTable({ masked: false });
    }

    function renderAnalytics() {
        const scale = PERIOD_SCALE[analyticsPeriod] || 1;
        const scaled = computeOverviewScaled(scale, analyticsPeriod);

        const setText = function (id, text) {
            const el = document.getElementById(id);
            if (el) el.textContent = text;
        };

        const setHtml = function (id, html) {
            const el = document.getElementById(id);
            if (el) el.innerHTML = html;
        };

        setText('analytics-kpi-vol', fmtCompactMoney(scaled.vol));
        setHtml('analytics-kpi-vol-delta', formatDeltaCompare(scaled.vol, scaled.volChange, { compact: true }));
        setText('analytics-kpi-rebate', fmtMoney(scaled.rebate));
        setHtml('analytics-kpi-rebate-delta', formatDeltaCompare(scaled.rebate, scaled.rebateChange));
        setText('analytics-kpi-team-users', fmtNum(scaled.teamUsers));
        setHtml('analytics-kpi-team-users-delta', formatDeltaCompare(scaled.teamUsers, scaled.usersChange, { kind: 'count' }));
        setText('analytics-kpi-active-traders', fmtNum(scaled.activeTraders));
        setHtml('analytics-kpi-active-traders-delta', formatDeltaCompare(scaled.activeTraders, scaled.activeTradersChange, { kind: 'count' }));
        setText('analytics-kpi-net', fmtCompactMoney(scaled.net, { signed: true }));
        setHtml('analytics-kpi-net-delta', formatDeltaCompare(scaled.net, scaled.netDepositChange, { compact: true, signed: true }));
        setText('analytics-chart-period-tag', analyticsPeriod);

        renderAnalyticsTabContent(scaled);
        updatePeriodButtons('analytics-period-btn', analyticsPeriod);
    }

    function renderPartnerIdentityBar(superiorElId, ratioElId, info) {
        const el = document.getElementById(superiorElId);
        if (el) {
            if (info.superiorLevel <= 1) {
                el.innerHTML = '<span class="text-blue-600 font-black">一级代理</span>';
            } else if (info.masked) {
                let html = '<div><span class="font-mono font-black">' + esc(info.superiorUid || '—') + '</span></div>';
                if (info.superiorWallet) {
                    html += '<div class="mt-1"><span class="text-[10px] text-gray-500 font-mono">' + esc(info.superiorWallet) + '</span></div>';
                }
                el.innerHTML = html;
            } else {
                let html = '<div class="copy-chip"><span class="font-mono font-black">' + esc(info.superiorUid || '—') + '</span>' +
                    copyChipBtn(info.superiorUid || '', '上级 UID') + '</div>';
                if (info.superiorWallet) {
                    html += '<div class="copy-chip mt-1"><span class="text-[10px] text-gray-500 font-mono">' + esc(info.superiorWallet) + '</span>' +
                        copyChipBtn(info.superiorWalletFull || info.superiorWallet, '上级钱包地址') + '</div>';
                }
                el.innerHTML = html;
            }
        }
        const ratioEl = document.getElementById(ratioElId);
        if (ratioEl) ratioEl.textContent = info.ratio + '%';
    }

    function renderMySuperior() {
        renderPartnerIdentityBar('overview-my-superior', 'overview-my-ratio', {
            superiorLevel: mySuperiorInfo.level,
            superiorUid: mySuperiorInfo.parentUid,
            superiorWallet: mySuperiorInfo.parentWallet,
            superiorWalletFull: mySuperiorInfo.parentWalletFull,
            ratio: mySuperiorInfo.myRatio,
            masked: false
        });
    }

    function drillParentContext() {
        if (drillStack.length > 0) {
            const parentId = drillStack[drillStack.length - 1];
            const parentTeam = drillTeams[parentId];
            if (parentTeam) {
                return {
                    uid: parentTeam.uid,
                    wallet: parentTeam.wallet,
                    walletFull: parentTeam.walletFull || parentTeam.wallet,
                    level: parentTeam.superiorLevel ? parentTeam.superiorLevel + 1 : 2
                };
            }
        }
        return {
            uid: myPartnerProfile.uid,
            wallet: myPartnerProfile.wallet,
            walletFull: myPartnerProfile.walletFull,
            level: mySuperiorInfo.level
        };
    }

    function clampRatio(val) {
        const n = parseInt(val, 10);
        if (isNaN(n)) return 0;
        return Math.max(0, Math.min(MY_MAX_RATIO, n));
    }

    function setAdjustRatioValue(ratio) {
        ratio = clampRatio(ratio);
        const slider = document.getElementById('adjust-ratio-slider');
        const input = document.getElementById('adjust-ratio-input');
        const display = document.getElementById('adjust-ratio-display');
        if (slider) slider.value = ratio;
        if (input) input.value = ratio;
        if (display) display.textContent = ratio + '%';
        const partner = findSubPartner(adjustRatioPartnerId);
        updateAdjustRatioWarning(ratio, partner);
    }

    function settlementStatusLabel(status) {
        if (status === 'pending') return '<span class="text-amber-600 font-bold">待审核</span>';
        if (status === 'settled') return '<span class="text-green-600 font-bold">已发放</span>';
        return '<span class="text-gray-400">—</span>';
    }

    function partnerSettlementStatusLabel(status) {
        if (status === 'frozen') return '<span class="text-amber-600 font-bold">冻结待结算</span>';
        if (status === 'normal') return '<span class="text-green-600 font-bold">正常</span>';
        return '<span class="text-gray-400">—</span>';
    }

    function renderCommissionKpis() {
        const pendingToday = settlementRecords.filter(function (r) {
            return r.date === '2024-05-23' && r.status === 'pending';
        }).reduce(function (sum, r) { return sum + r.rebate; }, 0);
        const settledTotal = settlementRecords.filter(function (r) {
            return r.status === 'settled';
        }).reduce(function (sum, r) { return sum + r.rebate; }, 0);
        const yesterday = settlementRecords.find(function (r) { return r.date === '2024-05-22'; });

        const set = function (id, text) {
            const el = document.getElementById(id);
            if (el) el.textContent = text;
        };
        set('commission-kpi-pending-today', fmtMoney(pendingToday || 450.82));
        set('commission-kpi-settled-total', fmtMoney(settledTotal || 124500));
        set('commission-kpi-yesterday', fmtMoney(yesterday ? yesterday.rebate : 1120.5));
        set('commission-kpi-yesterday-status', yesterday && yesterday.status === 'settled' ? '已发放' : '待审核');
    }

    function renderSettlementTable() {
        renderCommissionKpis();

        let filtered = settlementRecords.filter(function (row) {
            if (row.status === 'rebate_stopped') return false;
            if (settlementStatusFilter !== 'all' && row.status !== settlementStatusFilter) return false;
            if (settlementDateFilter && row.date !== settlementDateFilter) return false;
            return true;
        });

        const settlementGetters = {
            date: function (r) { return new Date(r.date).getTime(); },
            vol: function (r) { return r.vol; },
            fee: function (r) { return rowFee(r, 'vol'); },
            rebate: function (r) { return r.rebate; }
        };
        filtered = applySort(filtered, settlementSort, settlementGetters);

        const sliced = slicePage(filtered, settlementPage, 10);
        settlementPage = sliced.page;

        const thead = document.getElementById('settlement-table-head');
        if (thead) {
            thead.innerHTML = '<tr>' +
                '<th class="px-6 py-4 cursor-pointer hover:text-black select-none" onclick="PartnerCenter.setSettlementSort(\'date\')">结算日期' + sortIconHtml('date', settlementSort) + '</th>' +
                '<th class="px-6 py-4 text-right cursor-pointer hover:text-black select-none" onclick="PartnerCenter.setSettlementSort(\'vol\')">团队交易额' + sortIconHtml('vol', settlementSort) + '</th>' +
                '<th class="px-6 py-4 text-right cursor-pointer hover:text-black select-none" onclick="PartnerCenter.setSettlementSort(\'fee\')">手续费(USDC)' + sortIconHtml('fee', settlementSort) + '</th>' +
                '<th class="px-6 py-4 text-right text-blue-600 cursor-pointer hover:text-black select-none" onclick="PartnerCenter.setSettlementSort(\'rebate\')">返佣金额' + sortIconHtml('rebate', settlementSort) + '</th>' +
                '<th class="px-6 py-4 text-right">状态</th>' +
                '<th class="px-6 py-4 text-right">操作</th>' +
                '</tr>';
        }

        const tbody = document.getElementById('settlement-table-body');
        if (tbody) {
            tbody.innerHTML = sliced.items.map(function (row) {
                const rowClass = row.status === 'pending' ? 'bg-amber-50/30' : 'hover:bg-slate-50';
                return '<tr class="' + rowClass + ' transition-colors">' +
                    '<td class="px-6 py-4 text-gray-900">' + row.date + '</td>' +
                    '<td class="px-6 py-4 text-right text-gray-700">' + fmtCompactMoney(row.vol) + '</td>' +
                    '<td class="px-6 py-4 text-right text-gray-700">' + fmtMoney(rowFee(row, 'vol')) + '</td>' +
                    '<td class="px-6 py-4 text-right">' + rebateAmountCell(row) + '</td>' +
                    '<td class="px-6 py-4 text-right">' + settlementStatusLabel(row.status) + '</td>' +
                    '<td class="px-6 py-4 text-right">' +
                    '<button type="button" onclick="PartnerCenter.openCommissionDetail(\'' + jsEsc(row.date) + '\')" class="text-blue-600 font-black hover:underline text-[11px]">佣金详情</button>' +
                    '</td></tr>';
            }).join('');
        }

        buildPaginationHtml('settlement-pagination', sliced.page, sliced.total, 10, 'PartnerCenter.goSettlementPage');
    }

    function getCommissionSummaryForDate(date) {
        const map = {};
        commissionDetailRecords.filter(function (row) {
            return row.date === date;
        }).forEach(function (row) {
            if (!map[row.uid]) {
                const meta = commissionUserMeta[row.uid] || {};
                map[row.uid] = {
                    uid: row.uid,
                    sourceType: row.sourceType,
                    remark: row.remark || '',
                    ratio: row.ratio,
                    wallet: meta.wallet || '',
                    walletFull: meta.walletFull || meta.wallet || '',
                    email: meta.email || '',
                    vol: 0,
                    fee: 0,
                    rebate: 0,
                    isPartner: row.sourceType === '下级'
                };
            }
            map[row.uid].vol += row.vol;
            map[row.uid].fee += rowFee(row, 'vol');
            map[row.uid].rebate += row.rebate;
        });
        return Object.keys(map).map(function (uid) { return map[uid]; });
    }

    function matchCommissionDetailSearch(row, q) {
        const hay = [row.uid, row.wallet, row.email, row.remark].filter(Boolean).join(' ').toLowerCase();
        return hay.indexOf(q) >= 0;
    }

    function formatSettlementDateSlash(isoDate) {
        if (!isoDate) return '—';
        return isoDate.replace(/-/g, '/');
    }

    function commissionTradesModalTitle(uid, date) {
        return (uid || '—') + ' - ' + formatSettlementDateSlash(date) + ' - 交易返佣流水';
    }

    function commissionUidCell(row) {
        let html = '<div class="copy-chip"><span class="font-mono font-black text-gray-900">' + esc(row.uid) + '</span>' + copyChipBtn(row.uid, 'UID') + '</div>';
        if (row.isPartner && row.remark) {
            html += '<div class="copy-chip mt-0.5"><span class="text-[9px] text-gray-400 font-bold">' + esc(row.remark) + '</span>' + copyChipBtn(row.remark, '合伙人备注') + '</div>';
        }
        return html;
    }

    function commissionContactCell(row) {
        if (row.email) {
            return '<div class="copy-chip"><span class="text-[10px] text-gray-500 font-bold">' + esc(row.email) + '</span>' + copyChipBtn(row.email, '邮箱') + '</div>';
        }
        if (row.wallet) {
            return '<div class="copy-chip"><span class="text-[10px] text-gray-500 font-bold font-mono">' + esc(row.wallet) + '</span>' + copyChipBtn(row.walletFull || row.wallet, '钱包地址') + '</div>';
        }
        return '—';
    }

    function getCommissionTradesForDateAndUid(date, uid) {
        return commissionDetailRecords.filter(function (row) {
            return row.date === date && row.uid === uid;
        }).sort(function (a, b) {
            return b.time.localeCompare(a.time);
        });
    }

    function syncSettlementFilterInputs() {
        const dateEl = document.getElementById('settlement-filter-date');
        const statusEl = document.getElementById('settlement-filter-status');
        if (dateEl) dateEl.value = settlementDateFilter;
        if (statusEl) statusEl.value = settlementStatusFilter;
    }

    function syncCommissionDetailFilterInputs() {
        const searchEl = document.getElementById('commission-detail-search');
        const typeEl = document.getElementById('commission-detail-type-filter');
        if (searchEl) searchEl.value = commissionDetailSearch;
        if (typeEl) typeEl.value = commissionDetailTypeFilter;
    }

    function renderCommissionDetailSummary() {
        const subtitle = document.getElementById('commission-detail-subtitle');
        if (subtitle) {
            subtitle.textContent = commissionDetailDate
                ? '结算日 ' + commissionDetailDate + ' · 各下级/直客当日返佣贡献。'
                : '请选择结算日查看返佣构成。';
        }

        renderCommissionDetailKpis();

        let summary = commissionDetailDate ? getCommissionSummaryForDate(commissionDetailDate) : [];
        if (commissionDetailTypeFilter !== 'all') {
            summary = summary.filter(function (row) { return row.sourceType === commissionDetailTypeFilter; });
        }
        if (commissionDetailSearch.trim()) {
            const q = commissionDetailSearch.trim().toLowerCase();
            summary = summary.filter(function (row) { return matchCommissionDetailSearch(row, q); });
        }

        const detailGetters = {
            vol: function (r) { return r.vol; },
            fee: function (r) { return r.fee; },
            rebate: function (r) { return r.rebate; }
        };
        summary = applySort(summary, commissionDetailSort, detailGetters);

        const sliced = slicePage(summary, commissionDetailSummaryPage, 10);
        commissionDetailSummaryPage = sliced.page;

        const thead = document.getElementById('commission-detail-summary-head');
        if (thead) {
            thead.innerHTML = '<tr>' +
                '<th class="px-5 py-3">UID</th>' +
                '<th class="px-5 py-3">钱包 / 邮箱</th>' +
                '<th class="px-5 py-3">下级/直客</th>' +
                '<th class="px-5 py-3 text-right">返佣比例/级差比例</th>' +
                '<th class="px-5 py-3 text-right cursor-pointer hover:text-black select-none" onclick="PartnerCenter.setCommissionDetailSort(\'vol\')">团队/个人日交易额' + sortIconHtml('vol', commissionDetailSort) + '</th>' +
                '<th class="px-5 py-3 text-right cursor-pointer hover:text-black select-none" onclick="PartnerCenter.setCommissionDetailSort(\'fee\')">手续费(USDC)' + sortIconHtml('fee', commissionDetailSort) + '</th>' +
                '<th class="px-5 py-3 text-right text-blue-600 cursor-pointer hover:text-black select-none" onclick="PartnerCenter.setCommissionDetailSort(\'rebate\')">级差/返佣收入' + sortIconHtml('rebate', commissionDetailSort) + '</th>' +
                '<th class="px-5 py-3 text-right">操作</th>' +
                '</tr>';
        }

        const tbody = document.getElementById('commission-detail-summary-body');
        if (tbody) {
            if (!sliced.items.length) {
                tbody.innerHTML = '<tr><td colspan="8" class="px-5 py-8 text-center text-gray-400 font-bold">该结算日暂无返佣明细</td></tr>';
            } else {
                tbody.innerHTML = sliced.items.map(function (row) {
                    const typeLabel = row.sourceType === '直客' ? '直客' : '下级';
                    return '<tr class="hover:bg-gray-50/80">' +
                        '<td class="px-5 py-3">' + commissionUidCell(row) + '</td>' +
                        '<td class="px-5 py-3 font-mono text-gray-700">' + commissionContactCell(row) + '</td>' +
                        '<td class="px-5 py-3 font-bold text-gray-900">' + esc(typeLabel) + '</td>' +
                        '<td class="px-5 py-3 text-right text-gray-600 font-bold">' + esc(row.ratio) + '</td>' +
                        '<td class="px-5 py-3 text-right font-black text-gray-900">' + fmtCompactMoney(row.vol) + '</td>' +
                        '<td class="px-5 py-3 text-right font-bold text-gray-700">' + fmtMoney(row.fee) + '</td>' +
                        '<td class="px-5 py-3 text-right font-black text-blue-600">' + fmtMoney(row.rebate) + '</td>' +
                        '<td class="px-5 py-3 text-right">' +
                        '<button type="button" onclick="PartnerCenter.openCommissionTradesModal(\'' + jsEsc(row.uid) + '\')" class="text-blue-600 font-black hover:underline text-[11px]">交易返佣流水</button>' +
                        '</td></tr>';
                }).join('');
            }
        }

        buildPaginationHtml('commission-detail-summary-pagination', sliced.page, sliced.total, 10, 'PartnerCenter.goCommissionDetailSummaryPage');
    }

    function renderCommissionTradesModal() {
        const trades = getCommissionTradesForDateAndUid(commissionDetailDate, commissionDetailSelectedUid);
        const titleEl = document.getElementById('commission-trades-modal-title');
        if (titleEl) {
            titleEl.textContent = commissionTradesModalTitle(commissionDetailSelectedUid, commissionDetailDate);
        }

        const sliced = slicePage(trades, commissionTradesModalPage, 10);
        commissionTradesModalPage = sliced.page;

        const tbody = document.getElementById('commission-trades-modal-body');
        if (tbody) {
            if (!sliced.items.length) {
                tbody.innerHTML = '<tr><td colspan="5" class="px-5 py-8 text-center text-gray-400 font-bold">暂无返佣流水</td></tr>';
            } else {
                tbody.innerHTML = sliced.items.map(function (row) {
                    return '<tr class="hover:bg-gray-50/80">' +
                        '<td class="px-5 py-3 text-gray-700">' + esc(row.time) + '</td>' +
                        '<td class="px-5 py-3 text-right font-black">' + fmtCompactMoney(row.vol) + '</td>' +
                        '<td class="px-5 py-3 text-right font-bold text-gray-700">' + fmtMoney(rowFee(row, 'vol')) + '</td>' +
                        '<td class="px-5 py-3 text-right text-gray-600 font-bold">' + esc(row.ratio) + '</td>' +
                        '<td class="px-5 py-3 text-right font-black text-blue-600">' + fmtMoney(row.rebate) + '</td>' +
                        '</tr>';
                }).join('');
            }
        }

        buildPaginationHtml('commission-trades-modal-pagination', sliced.page, sliced.total, 10, 'PartnerCenter.goCommissionTradesModalPage');
    }

    function openCommissionTradesModal(uid) {
        commissionDetailSelectedUid = uid || '';
        commissionTradesModalPage = 1;
        renderCommissionTradesModal();
        if (typeof toggleModal === 'function') toggleModal('modal-commission-trades');
    }

    function getSettlementRecord(date) {
        return settlementRecords.find(function (r) { return r.date === date; }) || null;
    }

    function settlementGrossRebate(row) {
        if (!row) return 0;
        return (row.rebate || 0) + (row.violationDeduction || 0);
    }

    function violationDeductionCell(row) {
        if (!row || !row.violationDeduction) return '';
        const label = '违规-' + fmtMoney(row.violationDeduction);
        const tip = row.violationReason || '违规扣除原因由后台配置';
        return '<span class="block mt-0.5">' + fieldHintHtml(label, tip) + '</span>';
    }

    function rebateAmountCell(row) {
        let html = '<span class="font-black text-blue-600">' + fmtMoney(row.rebate) + '</span>';
        html += violationDeductionCell(row);
        return html;
    }

    function renderCommissionDetailKpis() {
        const row = commissionDetailDate ? getSettlementRecord(commissionDetailDate) : null;
        const panel = document.getElementById('commission-detail-kpi-panel');
        if (panel) panel.classList.toggle('hidden', !row);

        const setText = function (id, text) {
            const el = document.getElementById(id);
            if (el) el.textContent = text;
        };

        if (!row) return;

        const gross = settlementGrossRebate(row);
        setText('commission-detail-kpi-vol', fmtCompactMoney(row.vol));
        setText('commission-detail-kpi-gross-rebate', fmtMoney(gross));
        setText('commission-detail-kpi-final-rebate', fmtMoney(row.rebate));

        const violationWrap = document.getElementById('commission-detail-kpi-violation-wrap');
        const violationVal = document.getElementById('commission-detail-kpi-violation');
        const violationReason = document.getElementById('commission-detail-kpi-violation-reason');
        if (violationWrap) violationWrap.classList.remove('hidden');
        if (row.violationDeduction) {
            if (violationVal) violationVal.textContent = '-' + fmtMoney(row.violationDeduction);
            if (violationReason) {
                violationReason.textContent = row.violationReason || '违规扣除原因由后台配置';
                violationReason.classList.remove('hidden');
            }
        } else {
            if (violationVal) violationVal.textContent = '—';
            if (violationReason) {
                violationReason.textContent = '';
                violationReason.classList.add('hidden');
            }
        }
    }

    function scaleDrillOverview(team, scale) {
        const o = team.overview;
        const vol = o.teamVol * scale;
        const selfVol = vol * 0.08;
        const directVol = vol * 0.18;
        const partnerVol = Math.max(0, vol - selfVol - directVol);
        const directUsers = Math.max((team.directClients || []).length, Math.round(o.totalUsers * 0.28));
        const partnerUsers = Math.max(0, o.totalUsers - directUsers - 1);
        const activeTraders = Math.round(o.activeUsers * Math.min(scale, 1.2));
        const directActive = Math.round(activeTraders * 0.35);
        const partnerActive = Math.max(0, activeTraders - directActive);
        const net = o.teamNetDeposit * scale;
        return {
            vol: vol, selfVol: selfVol, directVol: directVol, partnerVol: partnerVol,
            rebate: o.totalRebate * scale,
            selfRebate: o.selfRebate * scale, directRebate: o.directRebate * scale, gapRebate: o.gapRebate * scale,
            teamUsers: o.totalUsers, directUsers: directUsers, partnerUsers: partnerUsers,
            activeTraders: activeTraders, directActive: directActive, partnerActive: partnerActive,
            net: net, selfNet: net * 0.12, directNet: net * 0.28, partnerNet: net * 0.6
        };
    }

    function renderDrillOverview() {
        const team = currentDrillTeam();
        if (!team) return;
        const scale = PERIOD_SCALE[drillPeriod] || 1;
        const scaled = scaleDrillOverview(team, scale);

        const titleEl = document.getElementById('drill-page-title');
        if (titleEl) titleEl.textContent = team.name + ' 的团队';
        const subEl = document.getElementById('drill-page-subtitle');
        if (subEl) subEl.textContent = team.wallet + ' · 加入 ' + team.joinDate + (drillStack.length > 1 ? ' · 层级 ' + drillStack.length : '');

        const set = function (id, text) { const el = document.getElementById(id); if (el) el.textContent = text; };
        set('drill-team-vol', fmtCompactMoney(scaled.vol));
        set('drill-self-vol', fmtCompactMoney(scaled.selfVol));
        set('drill-direct-vol', fmtCompactMoney(scaled.directVol));
        set('drill-partner-vol', fmtCompactMoney(scaled.partnerVol));
        set('drill-total-rebate', fmtMoney(scaled.rebate));
        set('drill-self-rebate', fmtMoney(scaled.selfRebate));
        set('drill-direct-rebate', fmtMoney(scaled.directRebate));
        set('drill-gap-rebate', fmtMoney(scaled.gapRebate));
        set('drill-team-users', fmtNum(scaled.teamUsers));
        set('drill-direct-users', fmtNum(scaled.directUsers));
        set('drill-partner-users', fmtNum(scaled.partnerUsers));
        set('drill-active-traders', fmtNum(scaled.activeTraders));
        set('drill-direct-active-traders', fmtNum(scaled.directActive));
        set('drill-partner-active-traders', fmtNum(scaled.partnerActive));
        const netEl = document.getElementById('drill-team-net');
        if (netEl) {
            netEl.textContent = fmtCompactMoney(scaled.net, { signed: true });
            netEl.className = 'partner-kpi-value ' + (scaled.net >= 0 ? 'text-green-500' : 'text-red-500');
        }
        set('drill-self-net', fmtCompactMoney(scaled.selfNet, { signed: true }));
        set('drill-direct-net', fmtCompactMoney(scaled.directNet, { signed: true }));
        set('drill-partner-net', fmtCompactMoney(scaled.partnerNet, { signed: true }));

        updatePeriodButtons('drill-period-btn', drillPeriod);
        renderPartnerIdentityBar('drill-my-superior', 'drill-my-ratio', {
            superiorLevel: team.superiorLevel || 2,
            superiorUid: team.superiorUid,
            superiorWallet: team.superiorWallet || myPartnerProfile.wallet,
            superiorWalletFull: team.superiorWalletFull || myPartnerProfile.walletFull,
            ratio: team.ratio || 0,
            masked: true
        });
        renderSubPartnersTable({ masked: true, drill: true });
        renderDirectClientsTable({ masked: true, drill: true });
        updateDrillTableTabs();
    }

    function fieldHintHtml(label, tip) {
        return '<span class="user-scale-hint-wrap">' +
            '<span class="user-scale-hint-label">' + esc(label) + '</span>' +
            '<span class="user-scale-hint-pop" role="tooltip">' + esc(tip) + '</span>' +
            '</span>';
    }

    function userScaleHeaderHtml() {
        return fieldHintHtml('用户规模', ACTIVE_TRADERS_TIP);
    }

    function activeTradersHintHtml(label) {
        return fieldHintHtml(label || '团队交易人数', ACTIVE_TRADERS_TIP);
    }

    function teamNetDepositHintHtml(label) {
        return fieldHintHtml(label || '团队净入金', TEAM_NET_DEPOSIT_TIP);
    }

    function settlementStatusCell(row, scale, masked) {
        return partnerSettlementStatusLabel(row.settlementStatus || 'normal');
    }

    function gapIncomeCell(row, scale) {
        const gapIncome = row.gapIncome * scale;
        if (gapIncome) {
            return '<span class="font-black text-blue-600">' + fmtMoney(gapIncome) + '</span>';
        }
        return '<span class="font-black text-slate-400 italic">—</span>';
    }

    function matchUserSearch(row, q) {
        const hay = [row.uid, row.wallet, row.walletFull, row.email, row.remark, row.note].filter(Boolean).join(' ').toLowerCase();
        return hay.indexOf(q) >= 0;
    }

    function partnerUidCell(row, masked) {
        const uid = row.uid || '—';
        if (masked) {
            let html = '<span class="text-gray-900 font-black font-mono">' + esc(uid) + '</span>';
            if (row.remark) html += '<span class="block text-[10px] text-gray-400 font-bold mt-0.5">' + esc(row.remark) + '</span>';
            return html;
        }
        let html = '<div class="copy-chip"><span class="text-gray-900 font-black">' + esc(uid) + '</span>' + copyChipBtn(uid, 'UID') + '</div>';
        if (row.remark) {
            html += '<div class="copy-chip mt-1"><span class="text-[10px] text-gray-400 font-bold">' + esc(row.remark) + '</span>' + copyChipBtn(row.remark, '备注') + '</div>';
        }
        return html;
    }

    function partnerContactCell(row, masked) {
        if (masked) {
            if (row.wallet) return '<span class="text-[10px] text-gray-400 font-bold font-mono">' + esc(row.wallet) + '</span>';
            if (row.email) return '<span class="text-[10px] text-gray-400 font-bold">' + esc(row.email) + '</span>';
            return '<span class="text-gray-300">—</span>';
        }
        if (row.wallet) {
            return '<div class="copy-chip"><span class="text-[10px] text-gray-500 font-bold font-mono">' + esc(row.wallet) + '</span>' + copyChipBtn(row.walletFull || row.wallet, '钱包地址') + '</div>';
        }
        if (row.email) {
            return '<div class="copy-chip"><span class="text-[10px] text-gray-500 font-bold">' + esc(row.email) + '</span>' + copyChipBtn(row.email, '邮箱') + '</div>';
        }
        return '<span class="text-gray-300">—</span>';
    }

    function userIdentityCell(row, masked) {
        return partnerUidCell(row, masked) + '<div class="mt-1">' + partnerContactCell(row, masked) + '</div>';
    }

    function walletRemarkCell(row, masked) {
        return userIdentityCell(row, masked);
    }

    function renderSubPartnersTable(opts) {
        opts = opts || {};
        const masked = opts.masked;
        const drill = opts.drill;
        const scale = drill ? (PERIOD_SCALE[drillPeriod] || 1) : (PERIOD_SCALE[overviewPeriod] || 1);
        const sortState = drill ? drillSubSort : subPartnerSort;
        const headId = drill ? 'drill-sub-partner-table-head' : 'sub-partner-table-head';
        const bodyId = drill ? 'drill-sub-partner-table-body' : 'sub-partner-table-body';

        let list = drill ? (currentDrillTeam() ? currentDrillTeam().subPartners : []) : subPartnersData;
        const filter = drill ? drillSubFilter : subPartnerFilter;
        const search = drill ? drillSubSearch : subPartnerSearch;

        let filtered = list.filter(function (row) {
            if (filter !== 'all' && row.settlementStatus !== filter) return false;
            if (!search) return true;
            const q = search.toLowerCase();
            return matchUserSearch(row, q);
        });

        const getters = {
            gapIncome: function (r) { return r.gapIncome * scale; },
            totalVol: function (r) { return r.totalVol * scale; },
            totalFee: function (r) { return rowFee(r) * scale; },
            netDeposit: function (r) { return r.netDeposit; },
            tradeUsers: function (r) { return r.activeUsers; }
        };
        filtered = applySort(filtered, sortState, getters);

        const pageKey = drill ? drillSubPartnerPage : subPartnerPage;
        const sliced = slicePage(filtered, pageKey, 10);
        if (drill) drillSubPartnerPage = sliced.page;
        else subPartnerPage = sliced.page;

        const paginationId = drill ? 'drill-sub-partner-pagination' : 'sub-partner-pagination';
        const goFn = drill ? 'PartnerCenter.goDrillSubPage' : 'PartnerCenter.goSubPartnerPage';

        const sortFn = drill ? 'PartnerCenter.setDrillSubSort' : 'PartnerCenter.setSubPartnerSort';
        const thead = document.getElementById(headId);
        if (thead) {
            const partnerCol = masked ? '下级合伙人' : '下级合伙人 UID';
            thead.innerHTML =
                '<tr>' +
                '<th class="px-6 py-4">加入时间</th>' +
                '<th class="px-6 py-4">' + partnerCol + '</th>' +
                '<th class="px-6 py-4">钱包 / 邮箱</th>' +
                '<th class="px-6 py-4 text-center">设置比例</th>' +
                '<th class="px-6 py-4 text-center">我的级差</th>' +
                '<th class="px-6 py-4">结算状态</th>' +
                '<th class="px-6 py-4 text-right cursor-pointer hover:text-black select-none" onclick="' + sortFn + '(\'gapIncome\')">贡献级差收入' + sortIconHtml('gapIncome', sortState) + '</th>' +
                '<th class="px-6 py-4 text-right cursor-pointer hover:text-black select-none" onclick="' + sortFn + '(\'totalVol\')">总交易额' + sortIconHtml('totalVol', sortState) + '</th>' +
                '<th class="px-6 py-4 text-right cursor-pointer hover:text-black select-none" onclick="' + sortFn + '(\'totalFee\')">手续费(USDC)' + sortIconHtml('totalFee', sortState) + '</th>' +
                '<th class="px-6 py-4 text-right cursor-pointer hover:text-black select-none" onclick="' + sortFn + '(\'netDeposit\')">' + teamNetDepositHintHtml('总净入金') + sortIconHtml('netDeposit', sortState) + '</th>' +
                '<th class="px-6 py-4 text-center cursor-pointer hover:text-black select-none" onclick="' + sortFn + '(\'tradeUsers\')">' +
                userScaleHeaderHtml() + sortIconHtml('tradeUsers', sortState) + '</th>' +
                '<th class="px-6 py-4 text-right">操作</th>' +
                '</tr>';
        }

        const tbody = document.getElementById(bodyId);
        if (!tbody) return;

        tbody.innerHTML = sliced.items.map(function (row) {
            const activeUsers = Math.round(row.activeUsers * Math.min(scale, 1.2));
            const gapIncome = row.gapIncome * scale;
            const vol = row.totalVol * scale;
            const fee = rowFee(row) * scale;
            const rowClass = 'hover:bg-slate-50';
            const ratioClass = 'text-gray-700 font-bold';
            const gapClass = 'gap-tag';

            let actionHtml = '';
            if (masked) {
                actionHtml = '<button type="button" onclick="PartnerCenter.openDrillTeam(\'' + row.id + '\')" class="text-blue-600 font-black hover:underline">查看团队</button>';
            } else {
                actionHtml = '<button type="button" onclick="PartnerCenter.openDrillTeam(\'' + row.id + '\')" class="text-blue-600 font-black hover:underline">查看团队</button>' +
                    '<span class="mx-2 text-gray-200">|</span>' +
                    '<button type="button" class="text-gray-400 font-black hover:text-black hover:underline" onclick="PartnerCenter.openAdjustRatioModal(\'' + row.id + '\')">调整</button>';
            }

            return '<tr class="' + rowClass + ' transition-colors">' +
                '<td class="px-6 py-4 text-gray-400 font-bold">' + row.joinDate + '</td>' +
                '<td class="px-6 py-4">' + partnerUidCell(row, masked) + '</td>' +
                '<td class="px-6 py-4">' + partnerContactCell(row, masked) + '</td>' +
                '<td class="px-6 py-4 text-center ' + ratioClass + '">' + row.ratio + '%</td>' +
                '<td class="px-6 py-4 text-center"><span class="' + gapClass + '">' + row.gap + '%</span></td>' +
                '<td class="px-6 py-4">' + settlementStatusCell(row, scale, masked) + '</td>' +
                '<td class="px-6 py-4 text-right">' + gapIncomeCell(row, scale) + '</td>' +
                '<td class="px-6 py-4 text-right font-bold">' + fmtCompactMoney(vol) + '</td>' +
                '<td class="px-6 py-4 text-right font-bold">' + fmtMoney(fee) + '</td>' +
                '<td class="px-6 py-4 text-right font-bold text-green-500">' + fmtCompactMoney(row.netDeposit, { signed: true }) + '</td>' +
                '<td class="px-6 py-4 text-center">' + userScaleCell(activeUsers, row.totalUsers) + '</td>' +
                '<td class="px-6 py-4 text-right">' + actionHtml + '</td>' +
                '</tr>';
        }).join('');

        buildPaginationHtml(paginationId, sliced.page, sliced.total, 10, goFn);
    }

    function renderDirectClientsTable(opts) {
        opts = opts || {};
        const masked = opts.masked;
        const drill = opts.drill;
        const sortState = drill ? drillClientSort : directClientSort;
        const headId = drill ? 'drill-direct-client-table-head' : 'direct-client-table-head';
        const bodyId = drill ? 'drill-direct-client-table-body' : 'direct-client-table-body';

        const list = drill ? (currentDrillTeam() ? currentDrillTeam().directClients : []) : directClientsData;
        const getters = {
            totalVol: function (r) { return r.totalVol; },
            totalFee: function (r) { return r.totalFee; },
            rebate: function (r) { return r.rebate; },
            netDeposit: function (r) { return r.netDeposit; }
        };
        const sorted = applySort(list, sortState, getters);
        const pageKey = drill ? drillClientPage : directClientPage;
        const sliced = slicePage(sorted, pageKey, 10);
        if (drill) drillClientPage = sliced.page;
        else directClientPage = sliced.page;
        const paginationId = drill ? 'drill-direct-client-pagination' : 'direct-client-pagination';
        const goFn = drill ? 'PartnerCenter.goDrillClientPage' : 'PartnerCenter.goDirectClientPage';
        const sortFn = drill ? 'PartnerCenter.setDrillClientSort' : 'PartnerCenter.setDirectClientSort';
        const rebateColLabel = drill ? '级差收入' : '返佣金额';

        const thead = document.getElementById(headId);
        if (thead) {
            let header = '<tr>' +
                '<th class="px-6 py-4">注册时间</th>' +
                '<th class="px-6 py-4">直客 UID</th>' +
                '<th class="px-6 py-4">钱包 / 邮箱</th>' +
                '<th class="px-6 py-4 text-right cursor-pointer hover:text-black select-none" onclick="' + sortFn + '(\'totalVol\')">累计交易额' + sortIconHtml('totalVol', sortState) + '</th>' +
                '<th class="px-6 py-4 text-right cursor-pointer hover:text-black select-none" onclick="' + sortFn + '(\'totalFee\')">手续费(USDC)' + sortIconHtml('totalFee', sortState) + '</th>' +
                '<th class="px-6 py-4 text-right cursor-pointer hover:text-black select-none" onclick="' + sortFn + '(\'rebate\')">' + rebateColLabel + sortIconHtml('rebate', sortState) + '</th>' +
                '<th class="px-6 py-4 text-right cursor-pointer hover:text-black select-none" onclick="' + sortFn + '(\'netDeposit\')">' + teamNetDepositHintHtml('净入金') + sortIconHtml('netDeposit', sortState) + '</th>';
            if (!masked) {
                header += '<th class="px-6 py-4 text-right">操作</th>';
            }
            header += '</tr>';
            thead.innerHTML = header;
        }

        const tbody = document.getElementById(bodyId);
        if (!tbody) return;
        tbody.innerHTML = sliced.items.map(function (row) {
            const netClass = row.netDeposit >= 0 ? 'text-green-500' : 'text-red-400';
            let actionCell = '';
            if (!masked) {
                actionCell = '<td class="px-6 py-4 text-right">' +
                    '<button type="button" onclick="PartnerCenter.openAddSubPartnerModal(\'' + jsEsc(row.uid) + '\')" class="text-blue-600 font-black hover:underline">设置为下级合伙人</button>' +
                    '</td>';
            }
            return '<tr class="hover:bg-slate-50 transition-colors">' +
                '<td class="px-6 py-4 text-gray-400 font-bold">' + row.joinDate + '</td>' +
                '<td class="px-6 py-4">' + partnerUidCell(row, masked) + '</td>' +
                '<td class="px-6 py-4">' + partnerContactCell(row, masked) + '</td>' +
                '<td class="px-6 py-4 text-right font-bold">' + fmtCompactMoney(row.totalVol) + '</td>' +
                '<td class="px-6 py-4 text-right font-bold">' + fmtMoney(row.totalFee) + '</td>' +
                '<td class="px-6 py-4 text-right font-black text-blue-600">' + fmtMoney(row.rebate) + '</td>' +
                '<td class="px-6 py-4 text-right font-bold ' + netClass + '">' + fmtCompactMoney(row.netDeposit, { signed: true }) + '</td>' +
                actionCell + '</tr>';
        }).join('');

        buildPaginationHtml(paginationId, sliced.page, sliced.total, 10, goFn);
    }

    function findPartnerRowById(partnerId) {
        let row = findSubPartner(partnerId);
        if (row) return row;
        const team = currentDrillTeam();
        if (team) {
            row = team.subPartners.find(function (r) { return r.id === partnerId; });
            if (row) return row;
        }
        Object.keys(drillTeams).forEach(function (tid) {
            if (!row) {
                row = drillTeams[tid].subPartners.find(function (r) { return r.id === partnerId; });
            }
        });
        return row;
    }

    function ensureDrillTeam(partnerId) {
        if (drillTeams[partnerId]) return drillTeams[partnerId];
        const row = findPartnerRowById(partnerId);
        if (!row) return null;
        const parentCtx = drillParentContext();
        drillTeams[partnerId] = {
            name: row.name || row.remark || '下级团队',
            label: row.remark || row.wallet,
            wallet: row.wallet,
            walletFull: row.walletFull || row.wallet,
            joinDate: row.joinDate,
            ratio: row.ratio,
            superiorLevel: parentCtx.level,
            superiorUid: parentCtx.uid,
            superiorWallet: parentCtx.wallet,
            superiorWalletFull: parentCtx.walletFull,
            overview: {
                teamVol: row.totalVol,
                totalRebate: Math.max(row.gapIncome * 4, 500),
                selfRebate: Math.max(row.gapIncome * 0.1, 50),
                directRebate: Math.max(row.gapIncome * 0.2, 80),
                gapRebate: row.gapIncome,
                teamNetDeposit: row.netDeposit,
                totalUsers: row.totalUsers,
                activeUsers: row.activeUsers
            },
            abnormalText: null,
            subPartners: [],
            directClients: [
                { joinDate: row.joinDate, wallet: '0x' + partnerId.slice(-2) + '...d01', walletFull: '0x' + partnerId + 'demo01', totalVol: Math.round(row.totalVol * 0.08), totalFee: Math.round(row.totalVol * 0.00008), rebate: Math.round(row.gapIncome * 0.3), netDeposit: Math.round(row.netDeposit * 0.1) }
            ]
        };
        return drillTeams[partnerId];
    }

    function renderInviteLinks() {
        let filtered = inviteLinksData.filter(function (row) {
            if (!linksSearch) return true;
            const q = linksSearch.toLowerCase();
            return row.remark.toLowerCase().includes(q) || row.code.toLowerCase().includes(q);
        });

        const scale = PERIOD_SCALE[linksPeriod] || 1;
        const getters = {
            directCount: function (r) { return r.directCount; },
            subPartnerCount: function (r) { return r.subPartnerCount; },
            totalVol: function (r) { return r.totalVol * scale; },
            totalFee: function (r) { return row.totalFee * scale; },
            rebateIncome: function (r) { return r.rebateIncome * scale; },
            netDeposit: function (r) { return r.netDeposit; }
        };
        filtered = applySort(filtered, linksSort, getters);
        const sliced = slicePage(filtered, linksPage, 10);
        linksPage = sliced.page;

        const thead = document.getElementById('links-table-head');
        if (thead) {
            thead.innerHTML =
                '<tr>' +
                '<th class="px-6 py-4">備註名稱</th>' +
                '<th class="px-6 py-4">邀請碼</th>' +
                '<th class="px-6 py-4 text-center cursor-pointer hover:text-black select-none" onclick="PartnerCenter.setLinksSort(\'directCount\')">直邀人數' + sortIconHtml('directCount', linksSort) + '</th>' +
                '<th class="px-6 py-4 text-center cursor-pointer hover:text-black select-none" onclick="PartnerCenter.setLinksSort(\'subPartnerCount\')">下級合伙人數' + sortIconHtml('subPartnerCount', linksSort) + '</th>' +
                '<th class="px-6 py-4 text-right cursor-pointer hover:text-black select-none" onclick="PartnerCenter.setLinksSort(\'totalVol\')">总交易额' + sortIconHtml('totalVol', linksSort) + '</th>' +
                '<th class="px-6 py-4 text-right cursor-pointer hover:text-black select-none" onclick="PartnerCenter.setLinksSort(\'totalFee\')">手续费(USDC)' + sortIconHtml('totalFee', linksSort) + '</th>' +
                '<th class="px-6 py-4 text-right cursor-pointer hover:text-black select-none" onclick="PartnerCenter.setLinksSort(\'rebateIncome\')">合计返佣收入' + sortIconHtml('rebateIncome', linksSort) + '</th>' +
                '<th class="px-6 py-4 text-right cursor-pointer hover:text-black select-none" onclick="PartnerCenter.setLinksSort(\'netDeposit\')">' + teamNetDepositHintHtml('总净入金') + sortIconHtml('netDeposit', linksSort) + '</th>' +
                '<th class="px-6 py-4 text-right">操作</th>' +
                '</tr>';
        }

        const tbody = document.getElementById('links-table-body');
        if (!tbody) return;
        tbody.innerHTML = sliced.items.map(function (row) {
            const vol = row.totalVol * scale;
            const fee = row.totalFee * scale;
            const rebate = row.rebateIncome * scale;
            const linkUrl = 'https://forx.finance/?ref=' + row.code;
            const defaultTag = row.isDefault ? ' <span class="text-[10px] font-black text-gray-400 ml-1">默认</span>' : '';
            return '<tr class="hover:bg-slate-50 transition-colors">' +
                '<td class="px-6 py-4 font-black">' + esc(row.remark) + defaultTag + '</td>' +
                '<td class="px-6 py-4 font-mono text-blue-600">' + esc(row.code) + '</td>' +
                '<td class="px-6 py-4 text-center font-bold">' + row.directCount + '</td>' +
                '<td class="px-6 py-4 text-center font-bold">' + row.subPartnerCount + '</td>' +
                '<td class="px-6 py-4 text-right font-bold">' + fmtCompactMoney(vol) + '</td>' +
                '<td class="px-6 py-4 text-right font-bold">' + fmtMoney(fee) + '</td>' +
                '<td class="px-6 py-4 text-right font-black text-blue-600">' + fmtMoney(rebate) + '</td>' +
                '<td class="px-6 py-4 text-right font-bold text-green-500">' + fmtCompactMoney(row.netDeposit, { signed: true }) + '</td>' +
                '<td class="px-6 py-4 text-right space-x-2 whitespace-nowrap">' +
                '<button type="button" onclick="PartnerCenter.copyText(\'' + jsEsc(linkUrl) + '\', \'邀请链接\')" class="text-blue-600 font-black hover:underline">複製連結</button>' +
                '<button class="text-gray-300">|</button>' +
                '<button type="button" onclick="openSharePoster(\'' + jsEsc(row.code) + '\')" class="text-gray-900 font-black hover:underline">分享海报</button>' +
                '<button class="text-gray-300">|</button>' +
                '<button type="button" onclick="openReferralModal(\'edit\', \'' + row.remark.replace(/'/g, "\\'") + '\', \'' + row.code + '\')" class="text-gray-400 hover:text-black">修改備註</button>' +
                '</td></tr>';
        }).join('');

        const countEl = document.getElementById('links-create-count');
        if (countEl) {
            countEl.textContent = '+ 創建新連結';
            countEl.disabled = false;
            countEl.classList.remove('opacity-50', 'cursor-not-allowed');
        }

        updateLinksPeriodButtons();
        buildPaginationHtml('links-pagination', sliced.page, sliced.total, 10, 'PartnerCenter.goLinksPage');
    }

    function renderTeamTreeLine(line, partnerId, expanded, masked) {
        const key = partnerId + '_' + line.id;
        const isOpen = expanded[key];
        let nodesHtml = '';
        if (isOpen) {
            nodesHtml = line.nodes.map(function (node, i) {
                const pad = 12 + i * 16;
                const identityLine = masked
                    ? '<span class="font-mono font-black text-gray-900 text-[11px]">' + esc(node.uid || node.wallet) + '</span>'
                    : userIdentityCell(node, false);
                const remarkLine = masked ? '' : '<div class="copy-chip mt-0.5"><span class="text-[10px] text-gray-500 font-bold">' + esc(node.remark) + '</span>' + copyChipBtn(node.remark, '备注') + '</div>';
                return '<div class="flex items-center gap-2 py-2 border-l-2 border-amber-200 ml-3" style="padding-left:' + pad + 'px">' +
                    '<div class="flex-1 min-w-0">' + identityLine + remarkLine + '</div>' +
                    '<span class="text-[11px] font-black text-amber-700 shrink-0">' + esc(node.ratio) + '</span></div>';
            }).join('');
        }
        return '<div class="tree-line-panel">' +
            '<div class="tree-line-header flex items-center justify-between px-4 py-3 hover:bg-amber-50/80" onclick="PartnerCenter.toggleTeamTreeLine(\'' + partnerId + '\', \'' + line.id + '\')">' +
            '<div class="min-w-0 flex-1"><p class="font-black text-amber-900 text-[11px]">' + esc(line.title) + '</p>' +
            '<p class="text-[10px] text-amber-700/80 font-medium mt-0.5 truncate max-w-[520px]">' + esc(line.summary) + '</p>' +
            (line.pausedVol ? '<p class="text-[10px] text-red-600 font-black mt-1">停止结算交易额 ' + fmtCompactMoney(line.pausedVol) + '</p>' : '') +
            '</div>' +
            '<span class="text-[10px] font-black text-amber-600 shrink-0 ml-2">' + (isOpen ? '收起' : '展开') + '</span></div>' +
            (isOpen ? '<div class="tree-line-body px-2 pb-2">' + nodesHtml + '</div>' : '') +
            '</div>';
    }

    function renderTeamTreeModalBody(partnerId) {
        const body = document.getElementById('team-tree-modal-body');
        if (!body) return;
        body.innerHTML = '<p class="text-gray-400 text-center py-6">暂无团队树明细</p>';
    }

    function openTeamTreeModal(partnerId, masked) {
        teamTreeModalMasked = !!masked;
        const partner = findSubPartner(partnerId) || findDrillSubPartner(partnerId);
        const subtitle = document.getElementById('team-tree-modal-subtitle');
        if (subtitle && partner) {
            const wallet = partner.wallet || '';
            subtitle.textContent = wallet;
        }
        teamTreeExpanded = {};
        renderTeamTreeModalBody(partnerId);
        window._teamTreeModalPartnerId = partnerId;
        toggleModal('modal-team-tree');
    }

    function findDrillSubPartner(id) {
        const team = currentDrillTeam();
        if (!team) return null;
        return team.subPartners.find(function (r) { return r.id === id; });
    }


    function updateAdjustRatioWarning(ratio, partner) {
        const warn = document.getElementById('adjust-ratio-warning');
        if (!warn || !partner) return;
        const minSub = partner.minSubRatio || 0;
        if (ratio > MY_MAX_RATIO) {
            warn.classList.remove('hidden');
            warn.textContent = '返佣比例不能超过您的最高比例 ' + MY_MAX_RATIO + '%。';
        } else {
            warn.classList.add('hidden');
            warn.textContent = '';
        }
    }

    function openAdjustRatioModal(partnerId) {
        const partner = findSubPartner(partnerId);
        if (!partner) return;
        adjustRatioPartnerId = partnerId;
        const walletEl = document.getElementById('adjust-ratio-wallet');
        const remarkEl = document.getElementById('adjust-ratio-remark');
        const remarkRow = document.getElementById('adjust-ratio-remark-row');
        if (walletEl) walletEl.textContent = partner.wallet;
        if (remarkEl && remarkRow) {
            if (partner.remark) {
                remarkEl.textContent = partner.remark;
                remarkRow.classList.remove('hidden');
            } else {
                remarkRow.classList.add('hidden');
            }
        }
        setAdjustRatioValue(partner.ratio);
        toggleModal('modal-adjust-ratio');
    }

    function updateDrillTableTabs() {
        const subTab = document.getElementById('drill-tab-sub-agent');
        const clientTab = document.getElementById('drill-tab-direct-client');
        const subTable = document.getElementById('drill-table-sub-agent');
        const clientTable = document.getElementById('drill-table-direct-client');
        const filterEl = document.getElementById('drill-sub-partner-status-filter');
        if (drillActiveTable === 'sub-agent') {
            if (subTab) subTab.className = 'tab-active pb-1';
            if (clientTab) clientTab.className = 'text-gray-400 font-bold pb-1 hover:text-black';
            if (subTable) { subTable.classList.remove('hidden'); subTable.classList.add('block'); }
            if (clientTable) { clientTable.classList.add('hidden'); clientTable.classList.remove('block'); }
            if (filterEl) filterEl.classList.remove('hidden');
        } else {
            if (clientTab) clientTab.className = 'tab-active pb-1';
            if (subTab) subTab.className = 'text-gray-400 font-bold pb-1 hover:text-black';
            if (clientTable) { clientTable.classList.remove('hidden'); clientTable.classList.add('block'); }
            if (subTable) { subTable.classList.add('hidden'); subTable.classList.remove('block'); }
            if (filterEl) filterEl.classList.add('hidden');
        }
    }

    function onTableSwitch(tableId) {
        activeOverviewTable = tableId;
        const filterEl = document.getElementById('sub-partner-status-filter');
        if (filterEl) {
            if (tableId === 'direct-client') filterEl.classList.add('hidden');
            else filterEl.classList.remove('hidden');
        }
    }

    window.PartnerCenter = {
        setOverviewPeriod: function (p) {
            overviewPeriod = p;
            renderOverview();
        },
        setAnalyticsPeriod: function (p) {
            analyticsPeriod = p;
            renderAnalytics();
        },
        setAnalyticsDimTab: function (tab) {
            analyticsDimTab = tab;
            renderAnalyticsDimTabs();
        },
        setDrillPeriod: function (p) {
            drillPeriod = p;
            renderDrillOverview();
        },
        setLinksPeriod: function (p) {
            linksPeriod = p;
            renderInviteLinks();
        },
        setLinksSort: function (key) {
            toggleSort(linksSort, key);
            renderInviteLinks();
        },
        setLinksSearch: function (q) {
            linksSearch = q;
            linksPage = 1;
            renderInviteLinks();
        },
        goLinksPage: function (p) {
            linksPage = Math.max(1, p);
            renderInviteLinks();
        },
        setSubPartnerFilter: function (v) {
            subPartnerFilter = v;
            subPartnerPage = 1;
            renderSubPartnersTable({ masked: false });
        },
        setSubPartnerSearch: function (q) {
            subPartnerSearch = q;
            subPartnerPage = 1;
            renderSubPartnersTable({ masked: false });
        },
        setSubPartnerSort: function (key) {
            toggleSort(subPartnerSort, key);
            renderSubPartnersTable({ masked: false });
        },
        setDrillSubFilter: function (v) {
            drillSubFilter = v;
            drillSubPartnerPage = 1;
            renderSubPartnersTable({ masked: true, drill: true });
        },
        setDrillSubSearch: function (q) {
            drillSubSearch = q;
            drillSubPartnerPage = 1;
            renderSubPartnersTable({ masked: true, drill: true });
        },
        setDrillSubSort: function (key) {
            toggleSort(drillSubSort, key);
            renderSubPartnersTable({ masked: true, drill: true });
        },
        setDirectClientSort: function (key) {
            toggleSort(directClientSort, key);
            renderDirectClientsTable({ masked: false });
        },
        setDrillClientSort: function (key) {
            toggleSort(drillClientSort, key);
            renderDirectClientsTable({ masked: true, drill: true });
        },
        switchDrillTable: function (tableId) {
            drillActiveTable = tableId === 'direct-client' ? 'direct-client' : 'sub-agent';
            updateDrillTableTabs();
        },
        copyText: copyText,
        openTeamTreeModal: openTeamTreeModal,
        toggleTeamTreeLine: function (partnerId, lineId) {
            const key = partnerId + '_' + lineId;
            teamTreeExpanded[key] = !teamTreeExpanded[key];
            renderTeamTreeModalBody(partnerId);
        },
        expandAllTeamTrees: function () {
            const partnerId = window._teamTreeModalPartnerId;
            if (!partnerId) return;
            renderTeamTreeModalBody(partnerId);
        },
        openAdjustRatioModal: openAdjustRatioModal,
        onAdjustRatioInput: function (val) {
            setAdjustRatioValue(val);
        },
        copyAdjustWallet: function () {
            const partner = findSubPartner(adjustRatioPartnerId);
            if (partner) copyText(partner.walletFull || partner.wallet, '钱包地址');
        },
        copyAdjustRemark: function () {
            const partner = findSubPartner(adjustRatioPartnerId);
            if (partner && partner.remark) copyText(partner.remark, '备注');
        },
        submitAdjustRatio: function () {
            const partner = findSubPartner(adjustRatioPartnerId);
            const input = document.getElementById('adjust-ratio-input');
            const slider = document.getElementById('adjust-ratio-slider');
            if (!partner) return;
            const ratio = clampRatio(input ? input.value : slider ? slider.value : 0);
            if (ratio > MY_MAX_RATIO) {
                alert('返佣比例不能超过 ' + MY_MAX_RATIO + '%');
                return;
            }
            if (ratio < (partner.minSubRatio || 0)) {
                if (!confirm('当前比例低于下级最高比例，将暂停相关返佣结算。是否确认调整？')) return;
            }
            partner.ratio = ratio;
            partner.gap = MY_MAX_RATIO - ratio;
            if (ratio >= partner.minSubRatio && ratio <= MY_MAX_RATIO) {
                partner.settlementStatus = 'normal';
            }
            toggleModal('modal-adjust-ratio');
            alert('返佣比例已更新为 ' + ratio + '%');
            renderSubPartnersTable({ masked: false });
        },
        openAddSubPartnerModal: function (uid) {
            const input = document.getElementById('input-add-agent-uid');
            if (input) input.value = uid || '';
            toggleModal('modal-add-agent');
        },
        addInviteLink: function (remark, code) {
            inviteLinksData.push({
                remark: remark, code: code, directCount: 0, subPartnerCount: 0,
                totalVol: 0, totalFee: 0, rebateIncome: 0, netDeposit: 0, isDefault: false
            });
            existingCodesList.push(code);
            linksPage = 1;
            renderInviteLinks();
            return true;
        },
        openDrillTeam: function (partnerId) {
            if (!ensureDrillTeam(partnerId)) return;
            drillStack.push(partnerId);
            drillSubFilter = 'all';
            drillSubSearch = '';
            drillActiveTable = 'sub-agent';
            drillSubPartnerPage = 1;
            drillClientPage = 1;
            if (typeof showMainPage === 'function') showMainPage('page-drill-overview');
            renderDrillOverview();
        },
        drillBack: function () {
            if (drillStack.length > 1) {
                drillStack.pop();
                renderDrillOverview();
            } else if (drillStack.length === 1) {
                drillStack = [];
                if (typeof showMainPage === 'function') showMainPage('page-overview');
            }
        },
        onTableSwitch: onTableSwitch,
        setSettlementDateFilter: function (v) {
            settlementDateFilter = v || '';
            settlementPage = 1;
            renderSettlementTable();
        },
        setSettlementStatusFilter: function (v) {
            settlementStatusFilter = v === 'pending' || v === 'settled' ? v : 'all';
            settlementPage = 1;
            renderSettlementTable();
        },
        setSettlementSort: function (key) {
            toggleSort(settlementSort, key);
            settlementPage = 1;
            renderSettlementTable();
        },
        openCommissionDetail: function (date) {
            commissionDetailDate = date || '';
            commissionDetailSelectedUid = '';
            commissionDetailSearch = '';
            commissionDetailTypeFilter = 'all';
            commissionDetailSummaryPage = 1;
            commissionTradesModalPage = 1;
            if (typeof showMainPage === 'function') showMainPage('page-commission-detail');
            syncCommissionDetailFilterInputs();
            renderCommissionDetailSummary();
        },
        setCommissionDetailSearch: function (q) {
            commissionDetailSearch = q || '';
            commissionDetailSummaryPage = 1;
            renderCommissionDetailSummary();
        },
        setCommissionDetailTypeFilter: function (v) {
            commissionDetailTypeFilter = v === '下级' || v === '直客' ? v : 'all';
            commissionDetailSummaryPage = 1;
            renderCommissionDetailSummary();
        },
        setCommissionDetailSort: function (key) {
            toggleSort(commissionDetailSort, key);
            commissionDetailSummaryPage = 1;
            renderCommissionDetailSummary();
        },
        openCommissionTradesModal: function (uid) {
            openCommissionTradesModal(uid);
        },
        backToCommission: function () {
            if (typeof showMainPage === 'function') showMainPage('page-settlement');
        },
        goCommissionDetailSummaryPage: function (p) {
            commissionDetailSummaryPage = Math.max(1, p);
            renderCommissionDetailSummary();
        },
        goCommissionTradesModalPage: function (p) {
            commissionTradesModalPage = Math.max(1, p);
            renderCommissionTradesModal();
        },
        goSettlementPage: function (p) {
            settlementPage = Math.max(1, p);
            renderSettlementTable();
        },
        goSubPartnerPage: function (p) {
            subPartnerPage = Math.max(1, p);
            renderSubPartnersTable({ masked: false });
        },
        goDirectClientPage: function (p) {
            directClientPage = Math.max(1, p);
            renderDirectClientsTable({ masked: false });
        },
        goDrillSubPage: function (p) {
            drillSubPartnerPage = Math.max(1, p);
            renderSubPartnersTable({ masked: true, drill: true });
        },
        goDrillClientPage: function (p) {
            drillClientPage = Math.max(1, p);
            renderDirectClientsTable({ masked: true, drill: true });
        },
        init: function () {
            onTableSwitch(activeOverviewTable);
            renderOverview();
            renderInviteLinks();
            syncSettlementFilterInputs();
            renderSettlementTable();
        },
        onPageShow: function (pageId) {
            var settlementBody = document.getElementById('settlement-table-body');
            if (settlementBody && !settlementBody.innerHTML.trim()) {
                this.init();
                return;
            }
            if (pageId === 'page-overview') renderOverview();
            else if (pageId === 'page-analytics') renderAnalytics();
            else if (pageId === 'page-settlement') {
                syncSettlementFilterInputs();
                renderSettlementTable();
            }
            else if (pageId === 'page-commission-detail') {
                syncCommissionDetailFilterInputs();
                renderCommissionDetailSummary();
            }
            else if (pageId === 'page-links') renderInviteLinks();
            else if (pageId === 'page-drill-overview') renderDrillOverview();
        }
    };
})();
