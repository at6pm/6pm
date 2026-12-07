import type { Entry } from '../catalogue-types';
import type { enCaptureAlerts } from '../en-capture-alerts';

export const zhHansCaptureAlerts: { readonly [Key in keyof typeof enCaptureAlerts]: Entry } = {
  'native.intents.catchAlert.title': '记下银行通知',
  'native.intents.catchAlert.description':
    '读取 iPhone 上的银行或电子钱包通知，把进出的钱放进 SpendMate 的收件箱。验证码、失败的付款和促销会被跳过。',
  'native.intents.catchAlert.alertTitle': '标题',
  'native.intents.catchAlert.subtitle': '副标题',
  'native.intents.catchAlert.body': '正文',
  'native.intents.catchAlert.date': '日期',
  'native.intents.catchAlert.app': 'App',
  'capture.alerts.name': '银行通知',
  'capture.alerts.sub': '银行和电子钱包的通知会自己记下',
  'capture.alerts.headline': '银行和电子钱包的通知，自己就记好了。',
  'capture.alerts.time': '大约一分钟，只需一次',
  'capture.alerts.step1': '在“快捷指令”中，为通知建一个自动化',
  'capture.alerts.step1Chip': '自动化 → 通知',
  'capture.alerts.step2': '选择你的银行和电子钱包 App',
  'capture.alerts.step3': '让它运行“记下银行通知”',
  'capture.alerts.step3Chip': '记下银行通知',
  'capture.alerts.tip':
    '验证码、失败的付款和促销会被跳过。已经通过 Apple Pay 或邮件记下的付款，不会重复添加。',
  'capture.alerts.privacy':
    '通知先在你的 iPhone 上读取，再由我们的服务器读第二遍：发送的是通知里的文字和金额，写了余额的话也包括余额。账号、卡号、手机号这类长号码会先隐藏。AI 在手机上运行时绝不发送。',
  'capture.alerts.cameIn': '进账 {amount}',
  'capture.alerts.skip.code': '验证码，已跳过',
  'capture.alerts.skip.failed': '付款失败，已跳过',
  'capture.alerts.skip.promo': '促销，已跳过',
  'capture.alerts.skip.balance': '余额提醒，已跳过',
  'capture.alerts.skip.security': '安全提醒，已跳过',
  'capture.alerts.skip.unread': '不是付款，已跳过',
  'capture.alerts.actionAdd': '获取 SpendMate 快捷指令',
  'capture.alerts.actionOpen': '打开快捷指令',
  'capture.walk.alerts.s1Title': '打开“自动化”并轻点 +',
  'capture.walk.alerts.s1Body':
    '在“快捷指令”中，依次轻点“资源库”“自动化”和 +。如果看到“描述快捷指令”，轻点“编辑”。',
  'capture.walk.alerts.s2Title': '添加“通知”触发条件',
  'capture.walk.alerts.s2Body':
    '在底部面板中轻点“自动化”，再轻点“通知”。会出现“当我收到来自 App 的通知时”这张卡片。',
  'capture.walk.alerts.s3Title': '选择你的银行和电子钱包',
  'capture.walk.alerts.s3Body':
    '轻点“App”，选择你的银行。再轻点 +，逐个添加你付款用的其他银行和电子钱包 App。',
  'capture.walk.alerts.s4Title': '添加“记下银行通知”',
  'capture.walk.alerts.s4Body':
    '轻点“搜索”，输入“银行通知”，然后轻点 SpendMate 的“记下银行通知”。把“标题”“副标题”“正文”和“日期”都设为这条通知自己的对应项。',
  'capture.walk.alerts.s5Title': '关闭“通知”，然后返回',
  'capture.walk.alerts.s5Body':
    '轻点触发条件上的 ›：保持“自动化”开启、“通知”关闭，这样通知会被悄悄记下。返回即自动存储。',
  'capture.walk.alerts.s6Title': '试一试',
  'capture.walk.alerts.s6Body': '用其中一个 App 付一小笔钱。通知一到，这笔付款就在收件箱里了。',
  'capture.walk.alerts.l1Title': '添加 SpendMate 的快捷指令',
  'capture.walk.alerts.l1Body':
    '轻点“获取 SpendMate 快捷指令”，再轻点“添加快捷指令”。它的名字是“Catch a bank alert”。',
  'capture.walk.alerts.l2Title': '开启自动化',
  'capture.walk.alerts.l2Body':
    '在“快捷指令”中打开它，轻点触发条件上的 ›。开启“自动化”，保持“通知”关闭，这样通知会被悄悄记下。返回即自动存储。',
  'capture.walk.alerts.l2ChooseBody':
    '在“快捷指令”中打开它，轻点顶部的“App”并选择你的银行，再轻点 + 逐个添加其他银行和电子钱包。',
  'capture.walk.alerts.l3Title': '发一条测试通知',
  'capture.walk.alerts.l3Body':
    '回到 SpendMate，轻点“发一条测试通知”。SpendMate 会给自己发一条，到达后告诉你。',
  'capture.walk.alerts.addBank':
    '你的银行不在快捷指令的列表里？打开它，轻点触发条件上的 + 添加该 App。如果 iOS 随后清空了列表，再用 + 把 SpendMate 和你用的每家银行加回来。',
  'capture.walk.alerts.mistake1':
    '“标题”“正文”或“日期”留空了。逐个轻点，选这条通知自己的对应项，否则什么都记不下来。',
  'capture.walk.alerts.mistake2': '“通知”开着。这样每条通知都会再提醒你一次，而不是被悄悄记下。',
  'capture.walk.alerts.mistake3':
    '只选了一个 App。把你用的每家银行和电子钱包都勾上，包括 MoMo 和 ZaloPay。',
  'capture.walk.alerts.linkedMistake1':
    '“自动化”没有开启。快捷指令添加后默认是关闭的：打开它，轻点触发条件上的 ›，开启“自动化”。',
  'capture.walk.alerts.linkedMistake3':
    '把 SpendMate 从触发条件里移除了。只有 SpendMate 在它的 App 列表里，测试通知才会到达：轻点 + 把它加回来。',
  'capture.walk.ios.notification': '通知',
  'capture.walk.ios.notificationEx': '“当我收到来自‘新闻’的通知时”',
  'capture.walk.ios.whenNotified': '当我收到来自以下 App 的通知时',
  'capture.walk.ios.notificationTitle': '通知 › 标题',
  'capture.walk.ios.notificationBody': '通知 › 正文',
  'capture.walk.ios.notificationDate': '通知 › 日期',
  'capture.walk.ios.notificationSummary': '当我收到来自 MB Bank 或 MoMo 的通知时',
  'capture.walk.ios.alertSearch': '银行通知',
  'capture.walk.ios.now': '现在',
  'capture.walk.test.alertRow': '银行通知 · 待确认',
  'capture.siri.name': '对 Siri 说',
  'capture.siri.sub': '说“用 6pm 记账”，再说花在哪儿',
  'capture.siri.headline': '说一声就记好一笔，不用打开 6pm。',
  'capture.siri.time': '不用设置',
  'capture.siri.step1': '说“嘿 Siri，用 6pm 记账”',
  'capture.siri.step1Chip': '用 6pm 记账',
  'capture.siri.step2': 'Siri 问多少钱时，说买了什么、花了多少',
  'capture.siri.step2Chip': '“河粉 45k”',
  'capture.siri.step3': '马上就进了今天的开销',
  'capture.siri.step3Chip': '今天',
  'capture.siri.tip': 'Siri 还听不懂越南语，用中文跟它说就好。想用越南语说，就按住快速记账。',
  'capture.backTap.name': '轻点背面',
  'capture.backTap.sub': '轻点 iPhone 背面两下，记一笔开销',
  'capture.backTap.headline': '背面轻点两下，快速记账就打开了。',
  'capture.backTap.time': '三十秒，只需一次',
  'capture.backTap.step1': '打开“设置”，依次进入“辅助功能”“触控”“轻点背面”',
  'capture.backTap.step1Chip': '轻点背面',
  'capture.backTap.step2': '选择“轻点两下”，再选 SpendMate 的“快速记账”',
  'capture.backTap.step2Chip': '轻点两下 → 快速记账',
  'capture.backTap.step3': '轻点 iPhone 背面两下，快速记账就打开了',
  'capture.backTap.step3Chip': '快速记账',
  'capture.backTap.tip':
    '没看到“快速记账”？在“快捷指令”中轻点 +，添加 SpendMate 的“快速记账”并存储。“轻点三下”也可以。',
  'capture.walk.ios.notificationSubtitle': '通知 › 副标题',
  'capture.walk.ios.notify': '通知',
  'capture.walk.ios.cancel': '取消',

  // Android: letting 6pm keep running, and bank alerts paused while access is off.
  'capture.alerts.keepRunning':
    '让 SpendMate 保持运行，手机休眠时通知也照样进来。有的手机把这项叫作“自启动”或“后台活动”。',
  'capture.alerts.keepRunningChip': '电池 → SpendMate',
  'capture.alerts.keepRunningOpen': '打开电池设置',
  'capture.alerts.paused.title': '银行通知已暂停',
  'capture.alerts.paused.body': 'SpendMate 看不到你的通知了。重新开启通知使用权，付款就会再次自动记下。',
  'capture.alerts.paused.action': '重新开启',
  'capture.alerts.steps.headline': '银行一发通知，开销就自己记好。',
  'capture.alerts.steps.addTitle': '添加快捷指令',
  'capture.alerts.steps.addLine': '打开后，轻点“添加快捷指令”。',
  'capture.alerts.steps.addAction': '获取快捷指令',
  'capture.alerts.steps.onTitle': '开启“自动化”',
  'capture.alerts.steps.onLine': '打开它，轻点 ›，开启“自动化”。',
  'capture.alerts.steps.testTitle': '试试是否有效',
  'capture.alerts.steps.testLine': 'SpendMate 会给自己发一条测试通知，不会记任何账。',
  'capture.alerts.steps.privacy': '服务器读取通知前，长号码会先被隐藏。',
  'capture.alerts.steps.privacyDevice': '通知只在这台 iPhone 上读取。',
  'capture.alerts.steps.done': '完成',
};
