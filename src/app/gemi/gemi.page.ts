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
  tag?: string; 
  // 新增：儲存 AI 分析後的巢狀規格結構
  groups?: {
    speClass: string;
    specType: string;
    options: { specName: string; price: number }[];
    selectedValue?: string; // 用於 UI 綁定單選狀態
  }[]; 
}
// 新增一個介面給 Variant 使用
interface VariantOption {
  specName: string;
  price: number;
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
  id: number;             // 前端專用唯一碼 (timestamp)
  storeId: string;        // 對應 menuList.storeId
  prodId: number;         // 對應 menuList.prodId
  prodName: string;       // 對應 menuList.prodName
  qty: number;            // 購買數量
  price: number;          // 單價 (對應 prod_specify.price 或 menuList.cost)
  customerName: string;   // 顧客資訊
  customerPhone: string;  // 顧客資訊
  
  // [New] 規格清單：完全對應 SQL 的 prod_speClass 與 prod_specify
  specList: {
    speClass: string;   // 對應 prod_speClass.speClass (例如: "甜度", "加購")
    specName: string;   // 對應 prod_speClass.specName (例如: "半糖", "滷蛋")
    price: number;      // 該選項的加價
  }[];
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
  storeName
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
// [New] 動態選單專用變數
variantOptions: VariantOption[] = []; // 價格/尺寸區
specGroups: any[] = [];               // 甜度/冰塊/配料區

// 用來儲存複選項目: key=groupName, value=Set<specName>
selectedDynamicOptions: { [key: string]: string[] } = {};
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

  // openAddToCart(item: MenuListSQL) {
  //   this.editingItem = item;
  //   this.isModalOpen = true;

  //   // 重置彈窗
  //   this.modalData.qty = 1;
  //   this.modalData.flavor = '正常';
  //   this.modalData.garnish = '正常';
  //   this.modalData.extras = [];
  //   // 保留上次輸入的名字電話
  //   if (!this.modalData.name) this.modalData.name = '訪客';
  // }
  openAddToCart(item: MenuListSQL) {
    this.editingItem = item;
    this.isModalOpen = true;

    // 1. 初始化基礎資料
    this.modalData.qty = 1;
    this.modalData.name = this.modalData.name || '訪客'; // 保留名字
    
    // 2. 清空並初始化動態變數
    this.variantOptions = [];
    this.specGroups = [];
    this.selectedDynamicOptions = {};
    
    // 3. 解析 groups 資料
    if (item.groups && item.groups.length > 0) {
      item.groups.forEach(group => {
        // 邏輯判斷：如果是「價格」或「尺寸」相關，放入 variantOptions
        if (group.speClass.includes('價格') || group.speClass.includes('尺寸')) {
          // 將選項轉換為 Variant 格式
          group.options.forEach(opt => {
            this.variantOptions.push({
              specName: opt.specName,
              price: opt.price > 0 ? opt.price : item.cost // 若沒寫價格則用本金
            });
          });
        } else {
          // 其他放入規格群組 (甜度/冰塊/加料)
          // 為了 UI 綁定，我們在 group 物件上直接擴充 selectedValue (單選用)
          const uiGroup = Object.assign({}, group, { selectedValue: '' });
          
          // 如果是必選 (單選)，預設選第一個
          if (uiGroup.specType === '必選' && uiGroup.options.length > 0) {
            uiGroup.selectedValue = uiGroup.options[0].specName;
          }

          this.specGroups.push(uiGroup);
        }
      });
    }

    // 4. 處理初始價格選取 (若有 Variant)
    this.modalData['selectedVariant'] = null; // 在 modalData 擴充一個欄位存選到的規格
    if (this.variantOptions.length > 0) {
      // 預設選第一個價格/尺寸
      this.selectVariant(this.variantOptions[0]);
    } else {
      // 若無 Variant，造一個假的「原價」讓計算邏輯一致
      this.selectVariant({ specName: '原價', price: item.cost });
    }
  }
   // 選擇價格/尺寸 (單選)
   selectVariant(variant: VariantOption) {
    this.modalData['selectedVariant'] = variant;
  }

  // 切換複選項目 (加料/選填)
  toggleDynamicOption(group: any, opt: any) {
    const groupName = group.speClass;
    if (!this.selectedDynamicOptions[groupName]) {
      this.selectedDynamicOptions[groupName] = [];
    }
    
    const list = this.selectedDynamicOptions[groupName];
    const idx = list.indexOf(opt.specName);

    if (idx > -1) {
      list.splice(idx, 1); // 取消選取
    } else {
      list.push(opt.specName); // 加入選取
    }
  }

  // 檢查是否已選取 (用於 UI 顯示打勾)
  isOptionSelected(group: any, opt: any): boolean {
    const list = this.selectedDynamicOptions[group.speClass];
    return list ? list.indexOf(opt.specName) > -1 : false;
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

  // get currentModalPrice() {
  //   if (!this.editingItem) return 0;
  //   let price = this.editingItem.cost;
  //   this.modalData.extras.forEach(extraName => {
  //     const extra = this.optionExtras.find(e => e.name === extraName);
  //     if (extra) price += extra.price;
  //   });
  //   return price * this.modalData.qty;
  // }
  get currentModalPrice() {
    if (!this.editingItem) return 0;
    
    let total = 0;

    // 1. 基礎價格 (來自選定的 Variant 或 商品原價)
    if (this.modalData['selectedVariant']) {
      total += this.modalData['selectedVariant'].price;
    } else {
      total += this.editingItem.cost;
    }

    // 2. 累加 specGroups 的加價
    this.specGroups.forEach(group => {
      // A. 處理單選 (必選) 的加價
      if (group.specType === '必選' && group.selectedValue) {
        const selectedOpt = group.options.find((o: any) => o.specName === group.selectedValue);
        if (selectedOpt) {
          total += selectedOpt.price;
        }
      }
      
      // B. 處理複選 (選填) 的加價
      if (group.specType !== '必選') {
        const selectedNames = this.selectedDynamicOptions[group.speClass] || [];
        selectedNames.forEach(name => {
          const opt = group.options.find((o: any) => o.specName === name);
          if (opt) {
            total += opt.price;
          }
        });
      }
    });

    return total * this.modalData.qty;
  }
  
  // confirmAddToCart() {
  //   if (!this.editingItem) return;

  //   // 收集所有選中的細項描述
  //   const toppings: string[] = [];
    
  //   // 收集單選描述 (甜度/冰塊)
  //   this.specGroups.forEach(group => {
  //     if (group.specType === '必選' && group.selectedValue) {
  //       toppings.push(`${group.speClass}:${group.selectedValue}`);
  //     }
  //   });

  //   // 收集複選描述 (加料)
  //   for (const key in this.selectedDynamicOptions) {
  //     if (this.selectedDynamicOptions.hasOwnProperty(key)) {
  //       const opts = this.selectedDynamicOptions[key];
  //       if (opts.length > 0) {
  //         toppings.push(...opts);
  //       }
  //     }
  //   }
  //   const variant = this.modalData['selectedVariant'];
  //   const variantName = (variant && variant.specName !== '原價') ? variant.specName : '';
  //   const newItem: CartItem = {
  //     id: Date.now(),
  //     storeId: this.currentStoreId,
  //     customerName: this.modalData.name,
  //     customerPhone: this.modalData.phone,
  //     prodName: this.editingItem.prodName,
  //     qty: this.modalData.qty,
  //     // 如果有選擇 Variant (大/小)，顯示在 flavor 欄位，否則留空
  //     flavor: variantName,
  //     garnish: '', // 舊欄位可留空或移除
  //     toppings: toppings,
  //     finalItemPrice: this.currentModalPrice / this.modalData.qty // 存單價
  //   };

  //   this.cart.push(newItem);
  //   this.closeModal();
  //   this.presentToast('已加入購物車');
  // }
  confirmAddToCart() {
    if (!this.editingItem) return;

    // 1. 準備規格清單容器
    const currentSpecs: { speClass: string, specName: string, price: number }[] = [];
    let unitPrice = 0; // 計算單價

    // 2. 處理「單選/必選」規格 (Variant: 價格/尺寸)
    // 邏輯：這通常決定了基礎價格
    const variant = this.modalData['selectedVariant'];
    if (variant) {
      unitPrice += variant.price;
      // 如果不是原價，也將其視為一種規格紀錄下來 (看需求，通常記錄 "尺寸:大" 是好的)
      if (variant.specName !== '原價') {
        currentSpecs.push({
          speClass: '規格', // 或 "尺寸"
          specName: variant.specName,
          price: variant.price // 這裡紀錄的是該規格的價格，總價由 unitPrice 累加
        });
      }
    } else {
      unitPrice += this.editingItem.cost;
    }

    // 3. 處理「群組」規格 (甜度/冰塊/加料)
    this.specGroups.forEach(group => {
      // A. 單選 (必選)
      if (group.specType === '必選' && group.selectedValue) {
        const selectedOpt = group.options.find((o: any) => o.specName === group.selectedValue);
        if (selectedOpt) {
          unitPrice += selectedOpt.price; // 累加價格
          currentSpecs.push({
            speClass: group.speClass,
            specName: group.selectedValue,
            price: selectedOpt.price
          });
        }
      }
      
      // B. 複選 (選填)
      const selectedNames = this.selectedDynamicOptions[group.speClass] || [];
      selectedNames.forEach(name => {
        const opt = group.options.find((o: any) => o.specName === name);
        if (opt) {
          unitPrice += opt.price; // 累加價格
          currentSpecs.push({
            speClass: group.speClass,
            specName: name,
            price: opt.price
          });
        }
      });
    });

    // 4. 建立符合 SQL 結構的 CartItem
    const newItem: CartItem = {
      id: Date.now(),
      storeId: this.currentStoreId,
      prodId: this.editingItem.prodId || 0, // 需確保 MenuListSQL 介面有此欄位
      prodName: this.editingItem.prodName,
      qty: this.modalData.qty,
      price: unitPrice,
      customerName: this.modalData.name,
      customerPhone: this.modalData.phone,
      specList: currentSpecs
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
    return this.cart.reduce((sum, item) => sum + (item.price * item.qty), 0);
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

      const prompt = `
      你是一個高階 POS 系統的菜單架構師。請分析這張菜單圖片，並將內容轉換為結構化的 JSON 資料。
      這張圖片可能來自小吃店、飲料店、餐廳或便當店，請根據圖片內容動態調整分析策略。

      【嚴格輸出規則】
      1. **輸出格式**：只回傳純 JSON 字串，嚴禁使用 Markdown (如 \`\`\`json) 或其他文字說明。
      2. **資料清理**：自動去除店名、電話、營業時間等非餐點資訊。去除菜名中的編號 (如 "A1. 牛肉麵" -> "牛肉麵")。去除價格符號。

      【JSON 結構定義】
      請回傳一個包含 
       - \`storeName\` (字串, 必填): 辨識出的店名。若圖片中沒有店名，請回傳 "快速點餐"。
     \`items\` 陣列的物件。
      每個 item 代表一道餐點，並包含以下欄位：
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
      {"storeName": "快速點餐",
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
        if (aiData.storeName) {
          this.storeName = aiData.storeName;
      }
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
            tag: '',
            groups: item.groups || []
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