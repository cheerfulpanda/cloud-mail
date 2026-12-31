// 用户协议内容（注册与登录时需勾选同意）
export const AGREEMENT_VERSION = '1.0'

export const USER_AGREEMENT = {
  version: AGREEMENT_VERSION,
  updatedAt: {
    zh: '2027 年 1 月 1 日',
    en: 'January 1, 2027'
  },
  zh: {
    title: '用户协议',
    sections: [
      {
        heading: '一、协议的接受',
        paragraphs: [
          '欢迎使用本电子邮箱服务（以下简称“本服务”）。本服务基于开源项目 Cloud Mail 搭建，由站点运营者（以下简称“我们”）独立运营。在注册、登录或使用本服务前，请您仔细阅读本协议的全部内容。',
          '您勾选“我已阅读并同意《用户协议》”并完成注册或登录，即视为您已充分理解并同意接受本协议全部条款的约束。如您不同意本协议的任何内容，请立即停止注册或使用本服务。'
        ]
      },
      {
        heading: '二、服务说明',
        paragraphs: [
          '本服务为您提供电子邮箱的接收、发送、管理与检索等功能，具体功能以页面实际提供为准。',
          '我们有权根据运营需要及法律法规要求，对服务内容进行变更、升级或调整，并尽可能提前在页面公告。本服务按“现状”与“可用”状态提供，我们不对服务的绝对连续、及时、安全或无误作出保证。'
        ]
      },
      {
        heading: '三、账号注册与安全',
        paragraphs: [
          '1. 您应确保注册所用邮箱地址及所填信息合法、真实、有效，并按页面要求完成必要的验证（如注册密钥、邮箱验证码、人机验证等）。',
          '2. 您的账号仅限本人使用，不得出借、转让、出租或出售。',
          '3. 您应妥善保管账号与密码，因您保管不善、主动泄露或他人盗用造成的损失由您自行承担。发现账号异常时，请立即修改密码或联系管理员。',
          '4. 如您利用本服务从事违法违规活动，我们有权在不另行通知的情况下采取限制功能、冻结、封禁或删除账号等措施。'
        ]
      },
      {
        heading: '四、用户行为规范',
        paragraphs: [
          '您承诺遵守中华人民共和国相关法律法规及您所在地的法律，不得利用本服务从事以下行为：',
          '1. 危害国家安全、泄露国家秘密、颠覆国家政权、破坏国家统一、损害国家荣誉和利益，或煽动民族仇恨、破坏民族团结的；',
          '2. 发送垃圾邮件、群发广告或推广信息、钓鱼欺诈、病毒木马、恶意链接，或未经许可向不特定多数人批量发送信息的；',
          '3. 冒充他人或机构、伪造发件人信息，实施诈骗或侵犯他人隐私、名誉、知识产权等合法权益的；',
          '4. 批量注册账号，或攻击、扫描、入侵、干扰本服务及他人系统的正常运行，绕过安全验证、频率限制的；',
          '5. 发送或存储暴力、色情、赌博、恐怖主义等违法违规或有害信息，以及从事其他违反公序良俗的行为的；',
          '6. 超出合理使用范围进行自动化批量操作，或将本服务用于对外提供商业性代收代发、反垃圾对抗等用途的。'
        ]
      },
      {
        heading: '五、内容、隐私与数据保护',
        paragraphs: [
          '1. 您通过本服务发送、接收、存储的邮件内容及附件归原权利人所有，我们不会将您的邮件内容用于商业目的，也不会向无关第三方披露。',
          '2. 您理解并同意：为提供、维护服务所必需（如收信过滤、反垃圾、故障排查、安全审计、司法或行政要求），我们及技术服务提供方（如 Cloudflare 等基础设施服务商）可能在必要范围内处理相关数据；使用本服务的部分功能（如启用 AI 验证码识别）时，相关邮件内容将提交给对应的平台 AI 服务处理。',
          '3. 请勿通过邮件传输敏感个人信息或高风险机密数据，并自行做好重要邮件的备份。因不可抗力或非我们过错导致的数据丢失或损坏，我们不承担超出法律强制规定范围的责任。'
        ]
      },
      {
        heading: '六、知识产权',
        paragraphs: [
          '本服务的页面设计、程序、标识、文档等知识产权归运营者或相应权利人（包括 Cloud Mail 开源项目作者）所有；基于 Cloud Mail 开源项目的使用须遵守其开源许可。未经授权，任何人不得以任何形式复制、修改、反编译、传播或用于商业目的。',
          '您对自己发送的邮件内容享有合法权益，并对其合法性承担责任。'
        ]
      },
      {
        heading: '七、第三方服务',
        paragraphs: [
          '本服务可能依赖 Cloudflare、Resend、第三方人机验证、第三方登录等服务。您理解并同意，因第三方服务引起的服务中断、延迟、数据变化或其他问题，我们将尽力协助处理，但依法不承担由此产生的直接或间接损失。'
        ]
      },
      {
        heading: '八、违规处理与责任限制',
        paragraphs: [
          '若您违反本协议或相关法律法规，我们有权视情节采取警告、删除内容、限制功能、暂停或终止账号使用等措施，并保留依法追究责任及向有关部门报告的权利。',
          '在法律允许的最大范围内，我们对因使用或无法使用本服务而产生的任何间接、附带、特殊或惩罚性损失不承担责任；我们的累计赔偿责任以您就本服务实际支付的费用为限。'
        ]
      },
      {
        heading: '九、服务的变更、中止与终止',
        paragraphs: [
          '我们可根据运营状况或法律法规要求变更、中止或终止全部或部分服务；因不可抗力、系统维护、网络故障或第三方原因导致服务中断的，我们不承担责任。您可随时停止使用本服务或申请注销账号。'
        ]
      },
      {
        heading: '十、协议的修改',
        paragraphs: [
          '我们有权根据需要对协议进行修改，修改后的协议将在页面公布。协议生效后如您继续注册、登录或使用本服务，即视为您接受修改后的协议；如不同意，应停止使用本服务。'
        ]
      },
      {
        heading: '十一、法律适用与争议解决',
        paragraphs: [
          '本协议的解释、效力及履行均适用中华人民共和国法律。因本协议产生的争议，双方应友好协商解决；协商不成的，任何一方可向运营者所在地有管辖权的人民法院提起诉讼。'
        ]
      },
      {
        heading: '十二、其他',
        paragraphs: [
          '如本协议任何条款被认定为无效或不可执行，不影响其他条款的效力。运营者联系方式以站点公布的管理员邮箱为准。本协议自您同意之时起生效。'
        ]
      }
    ]
  },
  en: {
    title: 'User Agreement',
    sections: [
      {
        heading: '1. Acceptance of the Agreement',
        paragraphs: [
          'Welcome to this email service (the "Service"). The Service is built on the open-source Cloud Mail project and operated independently by the site operator (the "Operator"). Please read this Agreement carefully before registering, signing in or using the Service.',
          'By ticking "I have read and agree to the User Agreement" and completing registration or sign-in, you confirm that you understand and accept all terms of this Agreement. If you do not agree with any part of it, please stop using the Service immediately.'
        ]
      },
      {
        heading: '2. Description of the Service',
        paragraphs: [
          'The Service provides email receiving, sending, management and search features. The actual features are subject to the pages provided.',
          'The Operator may change, upgrade or adjust the Service as needed and where required by law, with notice on the page where possible. The Service is provided on an "as is" and "as available" basis, without any guarantee of uninterrupted, timely, secure or error-free operation.'
        ]
      },
      {
        heading: '3. Account Registration and Security',
        paragraphs: [
          '1. You must ensure that the email address and information used for registration are lawful, authentic and valid, and complete the required verifications (such as registration keys, email verification codes and human verification).',
          '2. Your account is for your own use only and may not be lent, transferred, rented or sold.',
          '3. You are responsible for keeping your account and password safe. Losses caused by your own negligence, disclosure or unauthorized use by others shall be borne by you. If you notice any abnormal activity, change your password or contact the administrator immediately.',
          '4. If you use the Service for illegal or non-compliant activities, the Operator may restrict features, freeze, ban or delete your account without prior notice.'
        ]
      },
      {
        heading: '4. User Conduct',
        paragraphs: [
          'You agree to comply with applicable laws and regulations, and not to use the Service for any of the following:',
          '1. Endangering national security, disclosing state secrets, subverting state power, undermining national unity, harming national honor and interests, or inciting ethnic hatred;',
          '2. Sending spam, bulk advertisements or promotions, phishing, malware, malicious links, or unsolicited bulk messages;',
          '3. Impersonating any person or organization, forging sender information, committing fraud, or infringing privacy, reputation or intellectual property rights;',
          '4. Bulk-registering accounts, attacking, scanning, intruding into or interfering with the Service or other systems, or bypassing security checks and rate limits;',
          '5. Sending or storing violent, pornographic, gambling, terrorist or other illegal or harmful content, or otherwise violating public order and good customs;',
          '6. Automated bulk operations beyond reasonable use, or using the Service to provide commercial relay sending, anti-spam countermeasures, etc.'
        ]
      },
      {
        heading: '5. Content, Privacy and Data Protection',
        paragraphs: [
          '1. The emails and attachments you send, receive or store through the Service belong to their respective rights holders. The Operator will not use your email content for commercial purposes or disclose it to unrelated third parties.',
          '2. You understand and agree that the Operator and technical service providers (such as Cloudflare) may process relevant data to the extent necessary to provide and maintain the Service (e.g. mail filtering, anti-spam, troubleshooting, security auditing, legal or administrative requirements); when optional features such as AI verification-code recognition are enabled, relevant email content will be submitted to the corresponding platform AI service.',
          '3. Do not transmit sensitive personal information or highly confidential data by email, and back up important emails yourself. The Operator is not liable for data loss or damage caused by force majeure or causes beyond its control, except as required by law.'
        ]
      },
      {
        heading: '6. Intellectual Property',
        paragraphs: [
          'Intellectual property in the Service pages, programs, marks and documentation belongs to the Operator or the respective rights holders (including the authors of the Cloud Mail open-source project). Use of the Cloud Mail project must comply with its open-source license. No one may copy, modify, decompile, distribute or commercially use the Service without authorization.',
          'You retain lawful rights in the emails you send and are responsible for their legality.'
        ]
      },
      {
        heading: '7. Third-Party Services',
        paragraphs: [
          'The Service may rely on Cloudflare, Resend, third-party human verification and third-party sign-in services. You understand and agree that the Operator will try to help resolve interruptions, delays or data changes caused by third-party services, but is not liable for direct or indirect losses arising therefrom.'
        ]
      },
      {
        heading: '8. Violations and Limitation of Liability',
        paragraphs: [
          'If you violate this Agreement or applicable laws, the Operator may issue warnings, remove content, restrict features, suspend or terminate your account, and reserves the right to pursue legal liability and report to the authorities.',
          'To the maximum extent permitted by law, the Operator is not liable for any indirect, incidental, special or punitive damages arising from the use of or inability to use the Service; the Operator total liability shall not exceed the fees you actually paid for the Service.'
        ]
      },
      {
        heading: '9. Changes, Suspension and Termination of the Service',
        paragraphs: [
          'The Operator may change, suspend or terminate all or part of the Service based on operating conditions or legal requirements, and is not liable for interruptions caused by force majeure, maintenance, network failures or third-party reasons. You may stop using the Service or request account deletion at any time.'
        ]
      },
      {
        heading: '10. Amendments',
        paragraphs: [
          'The Operator may amend this Agreement as needed and will publish the amended version on the page. Continuing to register, sign in or use the Service after the amended Agreement takes effect constitutes acceptance of the amendment; otherwise you should stop using the Service.'
        ]
      },
      {
        heading: '11. Governing Law and Disputes',
        paragraphs: [
          'This Agreement is governed by the laws of the People\'s Republic of China. Disputes shall be resolved through friendly negotiation; failing that, either party may bring a lawsuit before the competent court where the Operator is located.'
        ]
      },
      {
        heading: '12. Miscellaneous',
        paragraphs: [
          'If any provision of this Agreement is held invalid or unenforceable, the remaining provisions remain in effect. The Operator contact address is the administrator email published on the site. This Agreement takes effect when you agree to it.'
        ]
      }
    ]
  }
}
