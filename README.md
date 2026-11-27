# pinode-visualization-app

PiNodeの計測状況をリアルタイムで可視化するためのフロントエンドを構成しています．

主な機能は以下の通りです．

- 選択デバイスのカメラ画像表示（S3），および環境データ表示（DynamoDB）
- 環境データの時系列グラフ表示
- 指定期間のセンサーデータのCSV出力
- 圃場（fieldID）の切り替え
- セクション▶株▶カメラ種別（例：メロンor萎れ）の順でデバイスを選択

---

## リポジトリ構成

```
pinode-visualization-app/
├── public/
├── src/
│   ├── index.tsx               # Amplify.configure等
│   ├── App.tsx                 # ルーティング
│   ├── config/
│   │   └── farm.ts             # fieldごとの設定
│   ├── constants/
│   │   ├── fields.ts           # field IDの読み込み（環境変数）と選択状態の保存
│   │   └── sensor.ts           # 表示指標の定義，ウィンドウ幅，更新間隔などの定数
│   ├── graphql/
│   │   ├── queries.ts          # listSensorDataByDevice, listDevices
│   │   └── mutations.ts        # createCsvExport
│   ├── hooks/
│   │   ├── useDevices.ts       # 圃場内のデバイス一覧取得
│   │   ├── useDeviceMapping.ts # デバイス▶株▶セクションへの対応付け
│   │   ├── useSensorDayData.ts # 1日分のセンサーデータ取得
│   │   ├── useSensorWindow.ts  # 表示ウィンドウ（3時間）の切り出し
│   │   └── useImageUrls.ts     # S3画像の署名付きURL生成
│   ├── components/
│   │   ├── layout/             # ヘッダー，フッター，共通レイアウト
│   │   ├── FieldSelector/      # 圃場選択
│   │   ├── DeviceSelector/     # セクショングリッド，株リスト，カメラ種別切替
│   │   └── SensorView/         # 画像，指標タブ，グラフ，CSV出力
│   ├── pages/
│   │   └── SensorDataPage.tsx  # センサーデータ表示ページ
│   ├── types/                  # Device / Plant / Section / SensorData の型定義
│   ├── utils/                  # 日時処理，セクションID解析，デバイス種別判定など
│   └── styles/                 # 全体CSS
├── package.json
└── tsconfig.json
```

---

## 使用AWSサービス

| サービス | 用途 |
|---|---|
| AWS Amplify Hosting | Webアプリのビルド・ホスティング（ブランチ単位でデプロイ） |
| AWS AppSync | GraphQL API．センサーデータ・デバイス一覧の取得，CSV出力（認証方式：APIキー） |
| Amazon DynamoDB | AppSyncのデータソースを使用．センサーデータテーブル，デバイス情報テーブル |
| Amazon S3 | カメラ画像，センサjsonの保存．CSV出力ファイルの配置 |
| Amazon Cognito（Identity Pool） | ゲストアクセスで一時認証情報を取得し，S3画像の署名付きURLを生成 |
| AWS Lambda | createCsvExport（Lambdaリゾルバ）による実装 |

### 使用するGraphQL操作

詳細はAWS AppSyncのコンソールより確認してください．

| 操作 | 種別 | 内容 |
|---|---|---|
| `listSensorDataByDevice` | Query | deviceIDと期間（`startTimestamp` / `endTimestamp`）を指定してセンサーデータを取得 |
| `listDevices` | Query | fieldIDを指定してデバイス一覧を取得 |
| `createCsvExport` | Mutation | deviceIDと期間を指定してCSVを生成し，ダウンロードURLを返す |

---

## 環境変数

ローカルでは `.env.development`，Amplify Hostingでは「環境変数」に設定します．

| 変数名 | 内容 |
|---|---|
| `REACT_APP_AWS_PROJECT_REGION` | AWSリージョン（例：`ap-northeast-1`） |
| `REACT_APP_COGNITO_IDENTITY_POOL_ID` | Cognito Identity Pool ID |
| `REACT_APP_S3_BUCKET` | 画像を保存しているS3バケット名 |
| `REACT_APP_APPSYNC_GRAPHQLENDPOINT` | AppSyncのGraphQLエンドポイント |
| `REACT_APP_APPSYNC_APIKEY` | AppSyncのAPIキー |
| `REACT_APP_FIELD_IDS` | 表示する圃場IDの一覧（カンマ区切り　例：`field-07,field-08`） |
| `REACT_APP_FIELD_ID` | 圃場IDの初期値（`REACT_APP_FIELD_IDS` 未設定時は単一圃場として使用） |

### ローカルでの起動

```bash
npm install
npm start      # http://localhost:3000
```

---

## 他プロジェクトで使用する場合の注意点

### 1. フロントエンド側で変更する箇所

- **`src/config/farm.ts`**
  - `DEVICE_TYPES`：計測対象に合わせて修正してください（例：メロン，トマト，萎れ）
  - `FIELD_LAYOUTS`：圃場ごとのセクションの並び順．未定義の圃場には `DEFAULT_LAYOUT`（rows: `[1,2,3]`，cols: `[3,2,1]`）が適用されます．
- **環境変数**：上記の圃場ID，AWSリソースの各値を設定します．コンソール等で確認してください．
- **`src/constants/sensor.ts` / `src/types/sensor.ts`**：計測項目が異なる場合は，指標の定義（`METRICS`）と型を修正します．GraphQLクエリ（`src/graphql/queries.ts`）の取得項目も合わせて変更が必要です．

### 2. バックエンド側の前提

- **AppSyncスキーマ**：`listSensorDataByDevice`，`listDevices`，`createCsvExport` の3つの操作が，上記の引数・戻り値で定義されている必要があります．
- **デバイス情報テーブル**：表示するデバイスは `listDevices` の結果だけで決まります．新しいデバイスは，以下の属性を持たせてテーブルに登録してください．

  | 属性 | 内容 |
  |---|---|
  | `deviceID` | センサーデータ側のdeviceIDと完全一致させる（大文字・小文字も区別） |
  | `fieldID` | 圃場ID |
  | `sectionID` | `N{行}E{列}` 形式（例：`N1E2`）．`farm.ts` のレイアウトに含まれない値は表示されない |
  | `plantID` / `plantNumber` | 株の識別子と番号（`plantNumber` は株リストの並び順に使用） |
  | `deviceType` | `farm.ts` の `DEVICE_TYPES` のキー（`melon` / `wilt`） |
  | `wiltDeviceId` | メロン用デバイスと対になる萎れ用デバイスのID（任意） |


### 3. 運用上の注意

- AppSyncのAPIキーには有効期限あり（最長1年?）

### 4. UIイメージ

<img width="419" height="335" alt="image1" src="https://github.com/user-attachments/assets/1f0aa13e-b6c9-496d-8bde-76e0b378a34e" />