import type { Entry } from '../catalogue-types';
import type { enCaptureAlerts } from '../en-capture-alerts';

export const koCaptureAlerts: { readonly [Key in keyof typeof enCaptureAlerts]: Entry } = {
  'native.intents.catchAlert.title': '은행 알림 잡기',
  'native.intents.catchAlert.description':
    'iPhone에서 은행·페이 앱 알림을 읽고, 오간 돈을 SpendMate 수신함에 넣어 둬요. 인증번호, 실패한 결제, 광고는 건너뛰어요.',
  'native.intents.catchAlert.alertTitle': '제목',
  'native.intents.catchAlert.subtitle': '부제목',
  'native.intents.catchAlert.body': '본문',
  'native.intents.catchAlert.date': '날짜',
  'native.intents.catchAlert.app': '앱',
  'capture.alerts.name': '은행 알림',
  'capture.alerts.sub': '은행·페이 알림이 알아서 기록돼요',
  'capture.alerts.headline': '은행이 알리면, SpendMate이 받아 적어요.',
  'capture.alerts.time': '1분 정도, 한 번만',
  'capture.alerts.step1': '단축어에서 알림 자동화 만들기',
  'capture.alerts.step1Chip': '자동화 → 알림',
  'capture.alerts.step2': '은행 앱과 페이 앱 고르기',
  'capture.alerts.step3': '“은행 알림 잡기”를 실행하게 설정',
  'capture.alerts.step3Chip': '은행 알림 잡기',
  'capture.alerts.tip':
    '인증번호, 실패한 결제, 광고는 건너뛰어요. Apple Pay나 이메일로 이미 잡힌 결제는 두 번 들어가지 않아요.',
  'capture.alerts.privacy':
    '알림은 먼저 iPhone 안에서 읽고, 서버에서 한 번 더 읽어요. 알림 문구와 금액이 전송되고, 잔액이 적혀 있으면 잔액도 포함돼요. 계좌·카드·전화번호 같은 긴 번호는 먼저 가려요. AI를 휴대폰에서 실행할 때는 보내지 않아요.',
  'capture.alerts.cameIn': '{amount} 입금',
  'capture.alerts.skip.code': '인증번호, 건너뜀',
  'capture.alerts.skip.failed': '실패한 결제, 건너뜀',
  'capture.alerts.skip.promo': '광고, 건너뜀',
  'capture.alerts.skip.balance': '잔액 알림, 건너뜀',
  'capture.alerts.skip.security': '보안 알림, 건너뜀',
  'capture.alerts.skip.unread': '결제 아님, 건너뜀',
  'capture.alerts.actionAdd': 'SpendMate 단축어 받기',
  'capture.alerts.actionOpen': '단축어 열기',
  'capture.walk.alerts.s1Title': '자동화를 열고 + 탭하기',
  'capture.walk.alerts.s1Body':
    '단축어에서 보관함, 자동화, + 순서로 탭하세요. “단축어 설명하기”가 보이면 편집을 탭하세요.',
  'capture.walk.alerts.s2Title': '알림 트리거 추가하기',
  'capture.walk.alerts.s2Body':
    '아래쪽 패널에서 자동화, 알림 순서로 탭하세요. “앱에서 알림을 받을 때” 카드가 나타나요.',
  'capture.walk.alerts.s3Title': '은행과 페이 앱 고르기',
  'capture.walk.alerts.s3Body':
    '앱을 탭해 은행을 고르세요. 결제에 쓰는 다른 은행·페이 앱도 +를 탭해 하나씩 추가하세요.',
  'capture.walk.alerts.s4Title': '“은행 알림 잡기” 추가하기',
  'capture.walk.alerts.s4Body':
    '검색을 탭하고 “은행 알림”을 입력한 다음 SpendMate의 은행 알림 잡기를 탭하세요. 제목, 부제목, 본문, 날짜는 각각 알림의 값으로 설정하세요.',
  'capture.walk.alerts.s5Title': '실행할 때 알림 끄고 돌아가기',
  'capture.walk.alerts.s5Body':
    '트리거의 ›를 탭하세요. 자동화는 켜고 실행할 때 알림은 꺼 두면 알림을 조용히 잡아요. 돌아가면 저장돼요.',
  'capture.walk.alerts.s6Title': '테스트하기',
  'capture.walk.alerts.s6Body':
    '그 앱 중 하나로 소액을 결제해 보세요. 알림이 오면 결제가 수신함에 와 있어요.',
  'capture.walk.alerts.l1Title': 'SpendMate 단축어 추가하기',
  'capture.walk.alerts.l1Body':
    '“SpendMate 단축어 받기”를 탭한 다음 단축어 추가를 탭하세요. 이름은 “Catch a bank alert”예요.',
  'capture.walk.alerts.l2Title': '자동화 켜기',
  'capture.walk.alerts.l2Body':
    '단축어에서 열고 트리거의 ›를 탭하세요. 자동화를 켜고 실행할 때 알림은 꺼 두면 알림을 조용히 잡아요. 돌아가면 저장돼요.',
  'capture.walk.alerts.l2ChooseBody':
    '단축어에서 열고 맨 위의 앱을 탭해 은행을 고른 다음, 다른 은행·페이 앱마다 +를 탭하세요.',
  'capture.walk.alerts.l3Title': '알림 테스트하기',
  'capture.walk.alerts.l3Body':
    'SpendMate으로 돌아와 “알림 테스트하기”를 탭하세요. SpendMate이 스스로에게 테스트 알림을 보내고, 도착하면 알려 줘요.',
  'capture.walk.alerts.addBank':
    '쓰는 은행이 단축어 목록에 없나요? 단축어를 열고 트리거의 +를 탭해 그 앱을 추가하세요. iOS가 목록을 비우면 +로 SpendMate과 쓰는 은행을 다시 추가하세요.',
  'capture.walk.alerts.mistake1':
    '제목, 본문, 날짜를 비워 둔 경우. 하나씩 탭해 알림의 값을 고르지 않으면 아무것도 기록되지 않아요.',
  'capture.walk.alerts.mistake2':
    '실행할 때 알림을 켜 둔 경우. 조용히 잡히지 않고 알림마다 한 번 더 울려요.',
  'capture.walk.alerts.mistake3':
    '앱을 하나만 고른 경우. MoMo, ZaloPay까지 쓰는 은행·페이 앱을 모두 체크하세요.',
  'capture.walk.alerts.linkedMistake1':
    '자동화를 켜지 않은 경우. 단축어는 꺼진 채로 추가돼요. 열어서 트리거의 ›를 탭하고 자동화를 켜세요.',
  'capture.walk.alerts.linkedMistake3':
    '트리거에서 SpendMate을 뺀 경우. 테스트 알림은 SpendMate이 트리거의 앱 목록에 있어야 도착해요. +로 다시 추가하세요.',
  'capture.walk.ios.notification': '알림',
  'capture.walk.ios.notificationEx': '“뉴스에서 알림을 받을 때”',
  'capture.walk.ios.whenNotified': '다음 앱에서 알림을 받을 때',
  'capture.walk.ios.notificationTitle': '알림 › 제목',
  'capture.walk.ios.notificationBody': '알림 › 본문',
  'capture.walk.ios.notificationDate': '알림 › 날짜',
  'capture.walk.ios.notificationSummary': 'MB Bank 또는 MoMo에서 알림을 받을 때',
  'capture.walk.ios.alertSearch': '은행 알림',
  'capture.walk.ios.now': '지금',
  'capture.walk.test.alertRow': '은행 알림 · 확인 대기',
  'capture.siri.name': 'Siri에게 말하기',
  'capture.siri.sub': '“6pm에 기록해”라고 한 뒤 뭐였는지 말하기',
  'capture.siri.headline': '6pm을 열지 않고 말로 지출을 기록해요.',
  'capture.siri.time': '설정할 것 없음',
  'capture.siri.step1': '“시리야, 6pm에 기록해”라고 말하기',
  'capture.siri.step1Chip': '6pm에 기록해',
  'capture.siri.step2': 'Siri가 얼마냐고 물으면 뭐에 얼마 썼는지 말하기',
  'capture.siri.step2Chip': '“쌀국수 45k”',
  'capture.siri.step3': '바로 오늘 지출에 들어가요',
  'capture.siri.step3Chip': '오늘',
  'capture.siri.tip':
    'Siri에게는 한국어로 말하면 돼요. Siri 없이 말로 넣고 싶다면 빠른 추가를 길게 누르세요.',
  'capture.backTap.name': '뒷면 탭',
  'capture.backTap.sub': 'iPhone 뒷면을 두 번 두드려 지출 기록',
  'capture.backTap.headline': '뒷면을 톡톡, 빠른 추가가 열려요.',
  'capture.backTap.time': '30초, 한 번만',
  'capture.backTap.step1': '설정에서 손쉬운 사용, 터치, 뒷면 탭 순서로 열기',
  'capture.backTap.step1Chip': '뒷면 탭',
  'capture.backTap.step2': '이중 탭을 고른 다음 SpendMate의 빠른 추가 선택',
  'capture.backTap.step2Chip': '이중 탭 → 빠른 추가',
  'capture.backTap.step3': 'iPhone 뒷면을 두 번 두드리면 빠른 추가가 열려요',
  'capture.backTap.step3Chip': '빠른 추가',
  'capture.backTap.tip':
    '빠른 추가가 안 보이나요? 단축어에서 +를 탭해 SpendMate의 빠른 추가를 넣고 저장하세요. 삼중 탭도 돼요.',
  'capture.walk.ios.notificationSubtitle': '알림 › 부제목',
  'capture.walk.ios.notify': '실행할 때 알림',
  'capture.walk.ios.cancel': '취소',

  // Android: letting 6pm keep running, and bank alerts paused while access is off.
  'capture.alerts.keepRunning':
    'SpendMate이 계속 실행되게 하면 휴대폰이 잠자는 동안에도 알림이 들어와요. 휴대폰에 따라 자동 실행 또는 백그라운드 활동이라고 해요.',
  'capture.alerts.keepRunningChip': '배터리 → SpendMate',
  'capture.alerts.keepRunningOpen': '배터리 설정 열기',
  'capture.alerts.paused.title': '은행 알림이 멈췄어요',
  'capture.alerts.paused.body':
    'SpendMate이 알림을 볼 수 없어요. 접근 권한을 다시 켜면 결제가 다시 저절로 기록돼요.',
  'capture.alerts.paused.action': '접근 권한 다시 켜기',
  'capture.alerts.steps.headline': '은행 알림으로 지출이 저절로 기록돼요.',
  'capture.alerts.steps.addTitle': '단축어 추가하기',
  'capture.alerts.steps.addLine': '열리면 단축어 추가를 탭하세요.',
  'capture.alerts.steps.addAction': '단축어 받기',
  'capture.alerts.steps.onTitle': '자동화 켜기',
  'capture.alerts.steps.onLine': '열어서 ›를 탭하고 자동화를 켜세요.',
  'capture.alerts.steps.testTitle': '잘 되는지 확인하기',
  'capture.alerts.steps.testLine': 'SpendMate이 스스로 테스트 알림을 보내요. 아무것도 기록되지 않아요.',
  'capture.alerts.steps.privacy': '서버가 알림을 읽기 전에 긴 번호는 가려져요.',
  'capture.alerts.steps.privacyDevice': '알림은 이 iPhone에서만 읽어요.',
  'capture.alerts.steps.done': '완료',
};
