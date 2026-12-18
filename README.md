# tw-freelance-calc — 2026 台灣接案勞報單扣繳與二代健保實拿計算機

100% 純前端瀏覽器運作、免登入、開源 MIT 授權的台灣接案報價計算機：

- **線上免費使用（GitHub Pages）**：https://wei1212wei.github.io/tw-freelance-calc/
- 支援正向試算（報價 → 實拿金額與實拿時薪）與**反推報價**（想實拿 X 元 → 應該報價多少）
- 支援 9A／9B 接案報酬、50 兼職薪資、公司行號 5% 應稅發票、海外收款（假設付款方未代扣）。
- 反推時也納入扣繳門檻與補充保費上限，發票模式的目標為未稅銷售額。

## 試算範圍

境內居住者 9A／9B 的單次報酬按 10% 計算，應扣稅額不超過 2,000 元免扣。所得稅取至整元，健保補充保費四捨五入至元。一般執行業務收入達 20,000 元，按 2.11% 計費，單次計費基數上限 1,000 萬元。給付時具備法定免扣資格並有證明者可勾選免扣。

非所屬投保單位給付的兼職薪資按實際給付年度試算，達所得稅起扣點按整筆預扣 5%，達當年月最低工資按整筆計收補充保費，適用相同計費上限。

| 給付年 | 兼職薪資所得稅起扣點 | 兼職薪資健保起扣點 |
| --- | ---: | ---: |
| 2025 | 88,501 | 28,590 |
| 2026 | 90,501 | 29,500 |
| 2027 | 90,501 | 30,900 |

依據 [各類所得扣繳率標準](https://law-out.mof.gov.tw/LawContent.aspx?id=FL005962)、[稅款計算](https://law.moj.gov.tw/LawClass/LawAll.aspx?pcode=G0320030)、[執行業務所得](https://www.etax.nat.gov.tw/etwmain/tax-info/understanding/tax-q-and-a/national/individual-income-tax/withheld-rule/rule/a7BB6R9)、[薪資扣繳](https://www.etax.nat.gov.tw/etwmain/tax-info/understanding/tax-q-and-a/national/individual-income-tax/withheld-rule/rule/NM11BZY)、[114 年表](https://www.etax.nat.gov.tw/etwmain/tax-info/innotative-tax-e-reference/withheld/regulation/Prj8q2V)、[116 年表](https://www.dot.gov.tw/singlehtml/ch_313?cntId=e0b58bf8365b46069b38672f16e99d41)、[歷年最低工資](https://www.mol.gov.tw/1607/28162/28166/28180/99861/28184/29016/post)、[健保署計算公式](https://www.nhi.gov.tw/ch/cp-3283-34642-2589-1.html)。

## 執行單元測試
```bash
node --test calc.test.mjs
```

## 搭配免費接案工具
- **[InvoiceLocal 免費無浮水印雙語 PDF 報價單／請款單](https://wei1212wei.github.io/invoicelocal/)**
- **[免費 `$0` 台灣接案防踩雷 10 項檢查表](https://weiwave3.gumroad.com/l/dpxrvc)**
- **[完整雙語台灣接案合約、SOW、催款腳本與 Excel 記帳表（75 折 `$14.25`）](https://weiwave3.gumroad.com/l/biakcp/LAUNCH25)**
