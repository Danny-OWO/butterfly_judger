window.COURSE_INFO = {
  name: "Butterfly Flying Practice",
  linkLabel: "複習 Snakify C++｜指標與記憶體位址",
  note: "原創練習 · 請用指標完成 TODO。判題只比對輸出，不檢查寫法。",
};
window.COURSE_UNITS = [{ id: 1, title: "指標（Pointers）" }];

function mission(id, title, statementZh, statementEn, body, cases) {
  const tests = cases.map(([input, output]) => ({ input: input + "\n", output: output + "\n" }));
  return {
    id, unit: 1, title, statementZh, statementEn, tests,
    sampleInput: tests[0].input, sampleOutput: tests[0].output,
    sourceUrl: "https://danny-owo.github.io/teaching_material/snakify/pointers/",
    template: `#include <iostream>
#include <vector>
#include <string>
using namespace std;

${body}
`,
  };
}

const printGarden = `    for (int i = 0; i < n; ++i) {
        if (i) cout << ' ';
        cout << flowers[i];
    }
    cout << '\\n';`;

window.COURSE_PROBLEMS = [
  mission("BFP001", "花蜜補給站",
    `左、右兩朵花各有一罐花蜜。小蝶只有一支滴管，今天要替其中一罐補充花蜜。
輸入一行 L R S D。L、R 是兩罐原有的滴數，S 是字母 L 或 R，指定要補的那罐，D 是補充滴數。三個整數皆在 0 到 1000 之間。
輸出補完後的左、右滴數，以空格分隔。
練習用 & 取得目標的位址，再用 *p 把 D 加進去。即使兩罐原本一樣多，也只補指定的那罐。`,
    `Read L R S D. The left and right jars hold L and R drops. Add D drops only to the jar named by S (L or R). All integers are in [0, 1000]. Print both final amounts, left first, separated by a space. Use a pointer to update the selected jar.`,
    `int main() {
    int left, right, drops;
    char side;
    cin >> left >> right >> side >> drops;
    int* p = nullptr;
    // TODO: 選定滴管指向的罐子，再補充花蜜。
    cout << left << ' ' << right << '\\n';
}`,
    [["8 3 R 5", "8 8"], ["4 4 L 2", "6 4"], ["0 0 R 1", "0 1"],
     ["7 2 L 0", "7 2"], ["1000 1 L 1000", "2000 1"]]),

  mission("BFP002", "聚光燈追著誰？",
    `蝴蝶舞台有 A、B 兩盞燈，遙控器起初指向 A。每個指令只做一件事。
S 切換控制目標，兩盞燈的亮度都不變。
+ 讓目前的燈亮度加 1。
C 把另一盞燈的亮度複製到目前的燈，控制目標不變。
第一行輸入初始亮度 A B（0 到 100），第二行是 1 到 100 個連在一起的指令。輸出最後的 A 亮度、B 亮度和目前控制的字母，以空格分隔。
範例中，S 選到 B，+ 讓 B 變成 8，C 又把 A 的 2 複製給 B，最後 + 讓 B 變成 3。試著分清楚 p = &b 和 *p = b。`,
    `Read initial brightness A B (0–100), then a string of 1–100 commands. Start on A. S switches targets without changing brightness, + increments the selected light, and C copies the other light's brightness into the selected one without switching. Print A, B and the selected letter, space-separated.`,
    `int main() {
    int a, b;
    string commands;
    cin >> a >> b >> commands;
    int* p = &a;
    for (char cmd : commands) {
        // TODO: 哪些指令改 p？哪些改 *p？
    }
    cout << a << ' ' << b << ' ' << (p == &a ? 'A' : 'B') << '\\n';
}`,
    [["2 7\nS+C+", "2 3 B"], ["1 9\nS", "1 9 B"], ["5 5\nS+S+", "6 6 A"],
     ["0 8\nC++", "10 8 A"], ["100 0\nSSS++S+C", "2 2 A"]]),

  mission("BFP003", "雙蝶搶花蜜",
    `兩隻蝴蝶同時降落。第一隻先吸走最多 3 滴，第二隻再吸走最多 2 滴。若停在同一朵花，第二隻只能吸剩下的花蜜。
第一行輸入花朵數 N（1 到 100），第二行是 N 朵花各自的滴數（0 到 100），第三行是兩隻蝴蝶停的位置 X Y（從 1 到 N）。
第一行輸出兩隻各吸到幾滴，第二行依原順序輸出各花剩餘滴數。同行數字以空格分隔。
請完成 sip，透過指標扣除花蜜並回傳實際吸到的滴數。範例中兩個指標指向同一朵花，所以第二隻只吸到 1 滴。`,
    `Read N (1–100), N nectar amounts (0–100), then two 1-based positions X Y. The first butterfly takes up to 3 drops at X, then the second takes up to 2 at Y. Positions may coincide. Print the two amounts taken, then the remaining amounts in order on the next line. Separate numbers with spaces. Implement sip using a pointer.`,
    `int sip(int* flower, int limit) {
    // TODO: 扣除並回傳實際吸到的滴數。
    return 0;
}

int main() {
    int n, x, y;
    cin >> n;
    vector<int> flowers(n);
    for (int& f : flowers) cin >> f;
    cin >> x >> y;
    int first = sip(&flowers[x - 1], 3);
    int second = sip(&flowers[y - 1], 2);
    cout << first << ' ' << second << '\\n';
${printGarden}
}`,
    [["3\n8 4 6\n2 2", "3 1\n8 0 6"], ["1\n0\n1 1", "0 0\n0"],
     ["2\n1 9\n2 1", "3 1\n0 6"], ["1\n7\n1 1", "3 2\n2"],
     ["4\n2 8 8 3\n1 4", "2 2\n0 8 8 1"]]),

  mission("BFP004", "雨夜的第一盞燈",
    `小蝶沿著步道找路。牠只有一顆電池，能將第一盞亮度嚴格低於 K 的燈調到 K。找不到就保留電池。
第一行輸入 N K（1 ≤ N ≤ 100，0 ≤ K ≤ 100），第二行輸入 N 個亮度（0 到 100）。
第一行輸出調整前該燈的亮度，找不到則輸出 SAFE。第二行輸出調整後的所有亮度，以空格分隔。
請回傳第一盞符合條件的燈的位址，找不到就回傳 nullptr。亮度 0 也是一筆有效資料！`,
    `Read N K (1 ≤ N ≤ 100, 0 ≤ K ≤ 100) and N brightness values (0–100). Return a pointer to the first value strictly below K, or nullptr. Print its original value and raise it to K. If none qualifies, print SAFE and change nothing. On line two print all final values separated by spaces.`,
    `int* firstDim(vector<int>& lights, int k) {
    // TODO: 回傳容器內元素的位址。
    return nullptr;
}

int main() {
    int n, k;
    cin >> n >> k;
    vector<int> lights(n);
    for (int& light : lights) cin >> light;
    int* p = firstDim(lights, k);
    // TODO: 輸出第一行，必要時調整亮度。
    for (int i = 0; i < n; ++i) {
        if (i) cout << ' ';
        cout << lights[i];
    }
    cout << '\\n';
}`,
    [["4 5\n5 3 0 7", "3\n5 5 0 7"], ["2 4\n4 9", "SAFE\n4 9"],
     ["1 1\n0", "0\n1"], ["3 10\n11 10 9", "9\n11 10 10"], ["2 0\n0 0", "SAFE\n0 0"]]),

  mission("BFP005", "會長大的空中花園",
    `空中花園起初是空的。每天早上，新花接在隊伍末尾。傍晚小蝶會選花蜜最多的一朵，吸走 1 滴。並列時選最早加入的那朵。若沒有花或全部是 0，就休息。
第一行輸入天數 D（1 到 100）。接著 D 行，每行先給當天新花數 M（0 到 20），再給這 M 朵花的滴數（0 到 100）。舊花保留前一天剩下的花蜜。
每天輸出一行，印出選中花朵的編號（按加入順序從 1 起算）和吸完後的滴數，以空格分隔。休息時輸出 REST。
範例第二天，舊花的 2 滴和新花的 2 滴並列，所以仍選 1 號。請在當天所有 push_back 完成後重新找位址，避免使用失效的指標。`,
    `Start with an empty garden. Read D (1–100). Each day read M (0–20) and append M nectar amounts (0–100). Keep previous flowers and their remaining nectar. Take one drop from the fullest flower, breaking ties by earliest arrival. Print its 1-based arrival number and remaining amount separated by a space, or REST if no nectar exists. Print one line per day. Obtain a fresh pointer after all daily insertions.`,
    `int* fullest(vector<int>& flowers) {
    // TODO: 沒有花蜜時回傳 nullptr，並列時保留最早的一朵。
    return nullptr;
}

int main() {
    int days;
    cin >> days;
    vector<int> flowers;
    while (days--) {
        int m;
        cin >> m;
        while (m--) {
            int drops;
            cin >> drops;
            flowers.push_back(drops);
        }
        int* p = fullest(flowers);
        // TODO: 有目標時可用 p - flowers.data() + 1 取得編號。
    }
}`,
    [["3\n2 3 1\n1 2\n0", "1 2\n1 1\n3 1"], ["2\n0\n2 0 0", "REST\nREST"],
     ["3\n1 1\n0\n1 5", "1 0\nREST\n2 4"], ["3\n3 2 2 2\n0\n0", "1 1\n2 1\n3 1"],
     ["3\n0\n1 4\n3 0 9 8", "REST\n1 3\n3 8"]]),
];
