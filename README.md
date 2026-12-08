# GBC Dental Fees 价目表网页

一个多语言、多币种的牙科价目表网页：
- 韩元原价，加上 AUD / USD / EUR / CNY / JPY 的大致金额
- 选 CNY 时页面显示中文，选 JPY 时显示日文，其余显示英文
- 带「下载 PDF」和「下载图片」按钮

汇率每个工作日由 GitHub Actions 从**韩国进出口银行（한국수출입은행）官方 API** 自动更新，写进网页后重新发布。

## 文件结构

```
gbc-dental-fees/
├─ site/
│  └─ index.html                  ← 网页本体（汇率写在 /*RATES*/ … /*END*/ 那一行）
├─ scripts/
│  └─ update_rates.py             ← 获取汇率并更新 index.html
├─ .github/
│  └─ workflows/
│     └─ update-rates.yml         ← 定时任务：每个工作日 11:40、14:40（首尔时间）运行
└─ README.md
```

## 设置步骤（只需一次）

### 1. 申请韩国进出口银行 API 密钥
1. 用**电脑**打开 https://www.koreaexim.go.kr/ir/HPHKIR020M01?apino=2&viewtype=C （手机端不能申请）
2. 申请「환율 정보」的 인증키（authkey），免费
3. 记下这串密钥，第 4 步要用

### 2. 新建 GitHub 仓库
1. 登录 GitHub → 右上角 **+** → **New repository**
2. 仓库名例如 `gbc-dental-fees`，选择 **Public**（免费账号的 GitHub Pages 只支持公开仓库）
3. 创建后，点 **uploading an existing file**，把这个文件夹里的所有内容拖进去，然后 **Commit changes**

> ⚠️ 有些电脑拖拽上传时会漏掉以点开头的 `.github` 文件夹。上传完请确认仓库里能看到 `.github/workflows/update-rates.yml`。
> 如果没有：**Add file → Create new file**，文件名填 `.github/workflows/update-rates.yml`，把文件内容粘贴进去，再保存。

### 3. 开启 GitHub Pages
仓库 **Settings → Pages → Build and deployment → Source** 选择 **GitHub Actions**。

### 4. 填入 API 密钥
仓库 **Settings → Secrets and variables → Actions → New repository secret**
- Name：`EXIM_API_KEY`
- Secret：第 1 步拿到的密钥

### 5. 手动运行一次进行测试
仓库 **Actions → Update exchange rates and publish → Run workflow**。
跑完后，网页地址会显示在 deploy 步骤里，一般是：

```
https://<你的GitHub用户名>.github.io/gbc-dental-fees/
```

> 上午 11 点前、周末或节假日手动运行时，API 还没有当天的数据，脚本会显示 "Nothing to do"，属于正常情况，页面会保留上一次的汇率。

## 日常运作
- 每个工作日首尔时间 11:40 自动更新，14:40 再补跑一次（GitHub 的定时任务有时会延迟几分钟到几十分钟）
- 汇率有变化时会自动提交一次 commit 并重新发布，没有变化就什么都不做
- 如果某个币种的汇率比上一次变动超过 8%，脚本会停下来不更新，GitHub 会发邮件通知运行失败，届时请人工确认一下
- 想修改价格或说明文字：直接编辑 `site/index.html` 并提交，页面会自动重新发布

## 绑定诊所自己的域名（可选）
**Settings → Pages → Custom domain** 填入域名（例如 `fees.gbcdental.com`），再到域名服务商那里加一条 CNAME 记录，指向 `<用户名>.github.io`。

## 修改价格
价格在 `site/index.html` 里的 `const P=[ … ]` 数组中，顺序与页面各分类一一对应；三种语言的项目名称和说明在下面的 `const L={ en:…, zh:…, ja:… }` 里。
