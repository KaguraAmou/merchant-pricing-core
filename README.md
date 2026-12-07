# Merchant Pricing Core

从商序电商工作台提取的离线 SKU 定价工具。它支持固定价和倍率加价两种规则，可用命令行批量试算，也可把 `priceSku` 集成到自己的 Node.js 工具。

## 批量试算

用 Node.js 22 或以上版本运行。直接编辑 `example.json` 中的规则和 SKU 数组即可开始。

```sh
node cli.js example.json
node --test
```

命令输出 JSON，`group` 为团购价，`single` 为单买价。输入有误时会在标准错误流报告问题并以非零状态退出。

## 从代码调用

```js
import { priceSku } from './pricing.js';

priceSku(1002, { mode: 'formula', multiplier: 1.25, addCents: 200, singleExtraCents: 100 });
// { group: 1453, single: 1553 }

priceSku(1002, { mode: 'fixed', groupCents: 1500, singleCents: 1600 });
// { group: 1500, single: 1600 }
```

金额以最小货币单位的整数表示。倍率最多四位小数。公式先对成本乘倍率按分四舍五入，再加固定金额。单买价必须大于团购价。计算在本机完成，示例使用合成 SKU。

源码按 [MIT 许可证](LICENSE) 发布。
