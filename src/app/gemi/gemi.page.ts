import { Component, OnInit } from '@angular/core';
import { LoadingController, ToastController } from '@ionic/angular';

// --------------------------------------------------------
// 1. 資料庫結構介面
// --------------------------------------------------------
export interface MenuListSQL {
  storeId: string;
  className: string;
  prodName: string;
  cost: number;
  descript: string;
  stopSelling: number;
  slot: number;
  minPrice: number;
  picture?: any;
  prodId?: number;
  tag?: string; // 用於顯示熱銷標籤
}

export interface MenuClassSQL {
  storeId: string;
  className: string;
  slot: string;
}

// --------------------------------------------------------
// 2. 購物車與彈窗介面 (補回)
// --------------------------------------------------------
export interface CartItem {
  id: number;
  storeId: string;
  customerName: string;
  customerPhone: string;
  prodName: string;
  qty: number;
  flavor: string;
  garnish: string;
  toppings: string[];
  finalItemPrice: number;
}

export interface ModalData {
  name: string;
  phone: string;
  flavor: string;
  garnish: string;
  extras: string[];
  qty: number;
}

// --------------------------------------------------------
// 3. AI 回傳結構
// --------------------------------------------------------
interface AI_Response_Item {
  prodName: string;
  cost: number;
  className: string;
  descript: string;
  groups: {
    speClass: string;
    specType: string;
    options: {
      specName: string;
      price: number;
    }[];
  }[];
}

@Component({
  selector: 'app-gemi',
  templateUrl: './gemi.page.html',
  styleUrls: ['./gemi.page.scss'],
})
export class GemiPage implements OnInit {

  // --- 核心變數 ---
  currentStoreId = 'ST02';
  menuItems: MenuListSQL[] = [];
  menuClass: MenuClassSQL[] = [];

  isProcessing = false;
  activeCategory = '';

  // --- UI 狀態控制 (補回) ---
  activeTab: string = 'order'; // 'order' | 'list'
  isModalOpen: boolean = false;
  editingItem: MenuListSQL | null = null;

  cart: CartItem[] = [];

  // 彈窗資料與預設選項
  modalData: ModalData = {
    name: '',
    phone: '',
    flavor: '正常',
    garnish: '正常',
    extras: [],
    qty: 1
  };

  // 靜態選項 (暫時使用固定選項，配合 HTML)
  optionFlavors = ['正常', '小辣', '中辣', '大辣'];
  optionGarnish = ['正常', '不加蔥', '不加香菜'];
  optionExtras = [
    { name: '加蛋', price: 15 },
    { name: '加飯', price: 10 },
    { name: '加起司', price: 20 },
    { name: '加貢丸', price: 10 }
  ];

  constructor(
    private loadingCtrl: LoadingController,
    private toastCtrl: ToastController
  ) { }

  ngOnInit() {
    // 初始化假資料，避免一進來全空
    this.menuClass = [{ storeId: this.currentStoreId, className: '熱門推薦', slot: '1' }];
    this.activeCategory = '熱門推薦';
  }

  // --------------------------------------------------------
  //  UI 顯示邏輯 (這是 HTML 能否顯示的關鍵！)
  // --------------------------------------------------------

  setCategory(catName: string) {
    this.activeCategory = catName;
  }

  // HTML 中的 *ngFor="let item of currentItems" 就是呼叫這裡
  get currentItems() {
    if (!this.activeCategory || this.menuItems.length === 0) return [];

    // 如果是預設的熱門推薦，但沒資料，就顯示全部 (或是您可以自訂邏輯)
    if (this.activeCategory === '熱門推薦' && this.menuItems.filter(i => i.className === '熱門推薦').length === 0) {
      return this.menuItems;
    }

    return this.menuItems.filter(item => item.className === this.activeCategory);
  }

  // --------------------------------------------------------
  //  點餐與購物車邏輯 (補回)
  // --------------------------------------------------------

  openAddToCart(item: MenuListSQL) {
    this.editingItem = item;
    this.isModalOpen = true;

    // 重置彈窗
    this.modalData.qty = 1;
    this.modalData.flavor = '正常';
    this.modalData.garnish = '正常';
    this.modalData.extras = [];
    // 保留上次輸入的名字電話
    if (!this.modalData.name) this.modalData.name = '訪客';
  }

  closeModal() {
    this.isModalOpen = false;
    this.editingItem = null;
  }

  changeQty(delta: number) {
    const newQty = this.modalData.qty + delta;
    if (newQty >= 1) this.modalData.qty = newQty;
  }

  toggleExtra(name: string, price: number) {
    const idx = this.modalData.extras.indexOf(name);
    if (idx > -1) {
      this.modalData.extras.splice(idx, 1);
    } else {
      this.modalData.extras.push(name);
    }
  }

  get currentModalPrice() {
    if (!this.editingItem) return 0;
    let price = this.editingItem.cost;
    this.modalData.extras.forEach(extraName => {
      const extra = this.optionExtras.find(e => e.name === extraName);
      if (extra) price += extra.price;
    });
    return price * this.modalData.qty;
  }

  confirmAddToCart() {
    if (!this.editingItem) return;

    const basePrice = this.editingItem.cost;
    let extraPrice = 0;
    this.modalData.extras.forEach(extraName => {
      const extra = this.optionExtras.find(e => e.name === extraName);
      if (extra) extraPrice += extra.price;
    });

    const newItem: CartItem = {
      id: Date.now(),
      storeId: this.currentStoreId,
      customerName: this.modalData.name,
      customerPhone: this.modalData.phone,
      prodName: this.editingItem.prodName,
      qty: this.modalData.qty,
      flavor: this.modalData.flavor,
      garnish: this.modalData.garnish,
      toppings: this.modalData.extras.slice(),
      finalItemPrice: basePrice + extraPrice
    };

    this.cart.push(newItem);
    this.closeModal();
    this.presentToast('已加入購物車');
  }

  deleteItem(item: CartItem) {
    const index = this.cart.indexOf(item);
    if (index > -1) {
      this.cart.splice(index, 1);
    }
  }

  get totalQty() {
    return this.cart.reduce((sum, item) => sum + item.qty, 0);
  }

  get totalPrice() {
    return this.cart.reduce((sum, item) => sum + (item.finalItemPrice * item.qty), 0);
  }

  sendSMS() {
    this.presentToast(`訂單已送出！總金額 $${this.totalPrice}`);
  }

  // --------------------------------------------------------
  //  AI 檔案處理 (您剛才做好的部分)
  // --------------------------------------------------------
  onMenuFileSelected(event: any) {
    if (event.target && event.target.files && event.target.files[0]) {
      const file = event.target.files[0];
      this.processImageMenu(file);
    }
  }

  async processImageMenu(file: File) {
    this.isProcessing = true;

    const loading = await this.loadingCtrl.create({
      message: 'AI 正在分析菜單內容...',
      spinner: 'crescent'
    });
    await loading.present();

    try {
      const base64Data = await this.fileToBase64(file);

      const apiKey = "AIzaSyDeD46kRujeByJ429gi_QeHl_0JZm38SDU";
      const url = `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash-preview-09-2025:generateContent?key=${apiKey}`;

/*
      const prompt = `
      你是一個通用型的餐飲菜單分析專家。這張圖片可能是小吃店、餐廳、飲料店或便當店的菜單。
      請分析圖片內容，並將資料轉換為 JSON 物件。
      【嚴格限制與規則】
        1. **輸出格式**：必須是純 JSON 物件，嚴禁包含 Markdown 標記。
        2. **排除無關資訊**：忽略店名、電話、地址、營業時間等非菜單內容。
        3. **menuItems (商品) 規範**：
           - \`prodName\` (菜名): 字串。必填。去除編號 (如 "1. 乾麵" -> "乾麵")，長度需小於 40 字元。
           - \`cost\` (價格): 數字 (Integer)。必填。自動去除 '$', 'NT$', '元' 等符號，只保留數字。
           - \`className\` (分類): 字串。必填。根據版面區塊推斷 (如 "麵食區", "飲料")。若無法判斷，預設為 "熱銷商品"。長度需小於 40 字元。
           - \`descript\` (描述): 字串。僅包含菜色內容描述，若無則回傳空字串 ""。長度需小於 1000 字元。
        4. **options (通用選項) 規範**：
           請觀察菜單上是否有適用於多數商品的選項。
           - \`flavors\`: 口味/程度類 (Array<string>)。例：["小辣", "中辣"] 或 ["半糖", "全糖"] 或 ["五分熟", "七分熟"]。
           - \`adjustments\`: 調整/去除類 (Array<string>)。例：["不蔥", "不香菜"] 或 ["少冰", "去冰"]。
        5. **addExtras (加購區) 規範**：
           - \`name\`: 名稱。 \`price\`: 價格。
        
       
        【JSON 範例】
        {
          "menuItems": [{"prodName":"招牌乾麵","cost":45,"className":"麵食","descript":""}],
          "options": { "flavors": ["不辣", "小辣"], "adjustments": ["不蔥"] },
          "addExtras": [{"name":"滷蛋","price":15}]
        }      `;
*/
const prompt = `
      你是一個高階 POS 系統的菜單架構師。請分析這張菜單圖片，並將內容轉換為結構化的 JSON 資料。
      這張圖片可能來自小吃店、飲料店、餐廳或便當店，請根據圖片內容動態調整分析策略。

      【嚴格輸出規則】
      1. **輸出格式**：只回傳純 JSON 字串，嚴禁使用 Markdown (如 \`\`\`json) 或其他文字說明。
      2. **資料清理**：自動去除店名、電話、營業時間等非餐點資訊。去除菜名中的編號 (如 "A1. 牛肉麵" -> "牛肉麵")。去除價格符號。

      【JSON 結構定義】
      請回傳一個包含 \`items\` 陣列的物件。每個 item 代表一道餐點，並包含以下欄位：
      - \`prodName\` (字串, 必填): 菜色名稱 (上限 40 字)。
      - \`cost\` (數字, 必填): 價格 (整數)。
      - \`className\` (字串, 必填): 分類名稱 (如 "主食", "單點", "飲料")。若無法辨識，預設 "熱銷商品"。
      - \`descript\` (字串): 菜色描述，若無則為空字串。
      - \`groups\` (陣列): 該餐點專屬的規格群組 (對應資料庫的 speClassList)。
        - 結構：{
            "speClass": "群組名稱 (如: 辣度, 甜度, 加料區)",
            "specType": "必選" 或 "選填",
            "options": [
              { "specName": "選項名稱 (如: 小辣, 半糖, 加蛋)", "price": 加價金額 (數字, 0 或 正整數) }
            ]
          }

      【智慧分析邏輯 (重要)】
      1. **小吃/餐廳模式**：
         - 若看到 "辣度選擇" (不辣/小辣/中辣)，請建立一個 \`speClass\`="辣度", \`specType\`="必選" 的群組。
         - 若看到 "加料區" (加蛋+10, 加麵+15)，請建立一個 \`speClass\`="加購", \`specType\`="選填" 的群組。
      2. **飲料店模式**：
         - 若判定為手搖飲，請自動補上兩個隱藏群組：
           (1) \`speClass\`="甜度" (必選): [全糖, 少糖, 半糖, 微糖, 無糖], price: 0
           (2) \`speClass\`="冰塊" (必選): [正常, 少冰, 微冰, 去冰, 溫, 熱], price: 0
         - 若菜單上有寫 "加珍珠+10"，則建立 \`speClass\`="加料" (選填)。
      3. **便當/套餐模式**：
         - 若有 "附湯/飲料" 選項，請建立對應的規格群組。
      4. **單純商品**：
         - 若該商品沒有任何選項 (如 "燙青菜")，\`groups\` 回傳空陣列 []。

      【JSON 範例】
      {
        "items": [
          {
            "prodName": "麻醬麵",
            "cost": 50,
            "className": "麵食類",
            "descript": "附清湯",
            "groups": [
              {
                "speClass": "辣度",
                "specType": "必選",
                "options": [ {"specName": "不辣", "price": 0}, {"specName": "小辣", "price": 0} ]
              },
              {
                "speClass": "加購",
                "specType": "選填",
                "options": [ {"specName": "加滷蛋", "price": 15}, {"specName": "加貢丸", "price": 10} ]
              }
            ]
          }
        ]
      }
      `;
      const payload = {
        contents: [{
          parts: [
            { text: prompt },
            { inlineData: { mimeType: file.type, data: base64Data } }
          ]
        }]
      };

      const responseData = await this.fetchWithRetry(url, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });

      let text = '';
      if (responseData &&
        responseData.candidates &&
        responseData.candidates.length > 0 &&
        responseData.candidates[0].content &&
        responseData.candidates[0].content.parts &&
        responseData.candidates[0].content.parts.length > 0) {
        text = responseData.candidates[0].content.parts[0].text;
      }

      if (text) {
        const cleanText = text.replace(/```json/g, '').replace(/```/g, '').trim();
        const aiData = JSON.parse(cleanText);
        const rawItems: AI_Response_Item[] = aiData.items || [];

        const dbMenuList: MenuListSQL[] = [];
        const dbMenuClass: any[] = [];
        const uniqueClassNames = new Set<string>();

        rawItems.forEach((item) => {
          dbMenuList.push({
            storeId: this.currentStoreId,
            className: item.className || '單點',
            prodName: item.prodName,
            cost: Number(item.cost) || 0,
            descript: item.descript || '',
            stopSelling: 0,
            minPrice: 1,
            slot: 99,
            prodId: 0,
            tag: ''
          });
          if (item.className) uniqueClassNames.add(item.className);
        });

        // 整理分類
        uniqueClassNames.forEach((name) => {
          dbMenuClass.push({ className: name });
        });

        const finalMenuClass: MenuClassSQL[] = dbMenuClass.map((c, idx) => ({
          storeId: this.currentStoreId,
          className: c.className,
          slot: (idx + 1).toString()
        }));

        console.log('AI Result:', dbMenuList);

        // --- 關鍵：更新 UI 變數 ---
        this.menuItems = dbMenuList;
        this.menuClass = finalMenuClass;

        // 自動切換到第一個分類，這樣畫面才會出現東西
        if (this.menuClass.length > 0) {
          this.activeCategory = this.menuClass[0].className;
        } else {
          this.activeCategory = '';
        }

        this.presentToast(`辨識成功！共 ${dbMenuList.length} 項商品。`);

      } else {
        throw new Error('AI 回傳內容為空');
      }

    } catch (error) {
      console.error('AI Processing Error:', error);
      this.presentToast('辨識失敗，請確認網路或更換圖片。', 'danger');
    } finally {
      loading.dismiss();
      this.isProcessing = false;
    }
  }

  // Helper Methods
  fileToBase64(file: File): Promise<string> {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.readAsDataURL(file);
      reader.onload = () => {
        const res = reader.result as string;
        resolve(res.split(',')[1]);
      };
      reader.onerror = error => reject(error);
    });
  }

  async fetchWithRetry(url: string, options: RequestInit, retries = 3): Promise<any> {
    try {
      const res = await fetch(url, options);
      if (!res.ok) throw new Error(`Status: ${res.status}`);
      return await res.json();
    } catch (err) {
      if (retries > 0) {
        await new Promise(r => setTimeout(r, 1000));
        return this.fetchWithRetry(url, options, retries - 1);
      }
      throw err;
    }
  }

  async presentToast(msg: string, color: string = 'success') {
    const toast = await this.toastCtrl.create({
      message: msg,
      duration: 3000,
      color: color,
      position: 'top'
    } as any);
    toast.present();
  }
}