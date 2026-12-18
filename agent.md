# Arcade のドット絵でキャラクターの顔を保つ

この手順は既存キャラクターの新技、衣装、イベント、アイコンを描くときに使う。ユーザーが指定した変更点を優先し、それ以外の顔立ちは元絵に合わせる。

## 生成前に基準を決める

1. 対象キャラの通常時のドット絵を開く。ユーザーが基準に指定した絵があれば、それを最優先する。新しく生成した画像だけを次の生成の基準にすると、繰り返すたびに顔が変わりやすい。
2. 正面や横顔など必要な向きの通常ポーズと、今回の動きに近い表情を選ぶ。基準画像を毎回、画像生成の参照入力に実際に添付する。ポーズや衣装の資料を追加する場合は、どの画像から何を採用するかを明記する。
3. 原寸で目・眉・鼻・口・耳・顎の位置、前髪と後ろ髪の輪郭、顔と体の大きさを確認する。絵柄の違うタイトルイラストや写真はドット絵の顔の基準に使わない。
4. 参照画像が見つからないときは、既存の描画処理が読み込んでいる素材と履歴を調べる。基準を特定できない場合はユーザーに確認する。

## Tomo の基準

![Tomo の基準ポーズ](docs/arcade/tomo-reference.png)

- [基準シート](docs/arcade/tomo-reference.png) は [tomo.webp](public/arcade/tomo.webp) の実際の戦闘コマを等倍で抜き出したもの。上段は左から 76、1、31、3。下段は 36、40、42、74。通常顔は 76 と 1、伏し目は 36、前傾は 40、キックは 42、閉眼して口を開く場面は 3 と 74 を参照する。
- 元シートは先頭のイラスト部分を除いて、左上を 0 番とする。コマ n の左上は x = (n % 8) × 192、y = 576 + floor(n / 8) × 192。1 コマは 192 × 192 px。素材を更新したら番号と参照画像を再確認する。
- 暗い茶髪、ゆるく分けた前髪、襟足で小さく結んだ髪、頬のほくろを保つ。目の白い部分、黒目の大きさ、眉の細さと傾き、鼻先から顎までの短い輪郭を合わせる。眉を過度につり上げたり、顎を四角く張らせたりしない。
- 細身の成人。通常は暗いプラム色の長袖、グレーのパンツ、黒い靴。変身時も体格、顔の幅、髪型を維持する。ほかの人物にはその人物の基準を用いる。

## 生成指示の例

参照画像と動作に合わせて角括弧を置き換える。横向きの Tomo の例。

> Use the attached original gameplay sprites as the identity reference for every frame. Keep Tomo's face width, short soft chin, eye shape and visible whites, thin eyebrows, small cheek mole, parted dark brown bangs and short low ponytail. Match the reference's pixel density, outlines, shading, head size and slim adult proportions. Change only [action, expression, clothing]. Keep facial landmarks consistent with the head angle. Draw [number] full-body poses facing [direction], in this order [poses]. Show natural contact between [hand, prop, other character]. Leave transparent gutters between equal cells. Include the full silhouette, hands and feet. No text or grid lines.

## 描き直しの判断

- まず少数のポーズで通常顔と最も角度が変わる顔を試す。元絵と同じ倍率で並べてから残りを作る。
- 既存の頭部は角度、光、首の付け根が合うときに使える。顔だけを引き伸ばしたり、体に合わせて変形したりしない。
- 首が切れる、顎と腕が重なる、グラスが口から離れる、表情と動きが合わない場合は、そのコマを全身から描き直す。複数人が接触する場面では必要に応じて手や小物を含む場面全体を描き直す。毎回最初の基準画像に戻る。
- 石を置く、飲む、相手の手を引く動作は、直前・接触・直後を描き分ける。顔の一致と動作の自然さの両方で採用を決める。

## 組み込みと確認

- 対象シートのコマ寸法、順序、透過、足元の基準点を維持する。Tomo の技は tomo-night.webp の 192 × 192 px、対局とドアは tomo-room.webp の 256 × 192 px。共通の元絵は新技の都合で上書きしない。
- 原寸、拡大、ゲームの表示サイズで確認する。通常から技へ、技から通常へ戻る瞬間も再生する。頭の大きさ、髪やほくろのちらつき、首の隙間、手と道具の接点、左右反転、隣のコマの混入を点検する。静止画だけで判断しない。
- 変更したコマを使う技アイコンとプレビューも更新する。対象外のキャラや背景が変わっていないことを確認する。
- 描画コードを変更したら、型チェックと関連テストを実行する。ユーザーには動作が分かるプレビューを添え、ブラウザでの実プレイと描画単体での確認を区別して報告する。
