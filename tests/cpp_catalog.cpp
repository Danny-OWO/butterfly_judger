// Browser integration fixture. The harness prefixes stdin with the problem
// ordinal so one compilation covers the entire catalog. No expected outputs
// are sent to the WebAssembly program.
#include <bits/stdc++.h>
using namespace std;
using I = long long;
using V = vector<I>;
void print(const V &v) {
    for (size_t i = 0; i < v.size(); ++i)
        cout << (i ? " " : "") << v[i];
    cout << '\n';
}
void yes(bool b) { cout << (b ? "YES" : "NO") << '\n'; }
double power(double a, int b) {
    if (b < 0)
        return 1 / power(a, -b);
    return b ? a * power(a, b - 1) : 1;
}
int main() {
    int p;
    cin >> p;
    cin.ignore();
    I a = 0, b = 0, c = 0, d = 0, e = 0, f = 0, n = 0, m = 0, k = 0, x = 0, y = 0, z = 0;
    double u, v, w, r;
    string s, t;
    V q;
    if (p >= 42 && p <= 53) {
        getline(cin, s);
        n = s.size();
        a = s.find('h');
        b = s.rfind('h');
        int first = s.find('f'), last = s.rfind('f');
        switch (p) {
        case 42:
            cout << s[2] << '\n'
                 << s[n - 2] << '\n'
                 << s.substr(0, 5) << '\n'
                 << s.substr(0, n - 2) << '\n';
            for (int start : {0, 1}) {
                for (int i = start; i < n; i += 2)
                    cout << s[i];
                cout << '\n';
            }
            reverse(s.begin(), s.end());
            cout << s << '\n';
            for (int i = 0; i < n; i += 2)
                cout << s[i];
            cout << '\n' << n;
            break;
        case 43: cout << 1 + count(s.begin(), s.end(), ' '); break;
        case 44:
            a = (n + 1) / 2;
            cout << s.substr(a) << s.substr(0, a);
            break;
        case 45:
            a = s.find(' ');
            cout << s.substr(a + 1) << " " << s.substr(0, a);
            break;
        case 46:
            if (first >= 0)
                cout << first;
            if (last != first)
                cout << " " << last;
            break;
        case 47: cout << (first < 0 ? -2 : int(s.find('f', first + 1))); break;
        case 48: cout << s.substr(0, a) << s.substr(b + 1); break;
        case 49:
            reverse(s.begin() + a, s.begin() + b + 1);
            cout << s;
            break;
        case 50:
            for (char h : s)
                if (h == '1')
                    cout << "one";
                else
                    cout << h;
            break;
        case 51:
            for (char h : s)
                if (h != '@')
                    cout << h;
            break;
        case 52:
            for (int i = a + 1; i < b; i++)
                if (s[i] == 'h')
                    s[i] = 'H';
            cout << s;
            break;
        case 53:
            for (int i = 0; i < n; i++)
                if (i % 3)
                    cout << s[i];
            break;
        }
        return 0;
    }
    if ((p >= 58 && p <= 66) || p == 69 || (p >= 70 && p <= 80)) {
        while (cin >> x && (p >= 70 || x))
            q.push_back(x);
        n = q.size();
        auto hi = max_element(q.begin(), q.end());
        switch (p) {
        case 58: cout << n; break;
        case 59: cout << accumulate(q.begin(), q.end(), 0LL); break;
        case 60: cout << setprecision(12) << accumulate(q.begin(), q.end(), 0.0) / n; break;
        case 61: cout << *hi; break;
        case 62: cout << (hi - q.begin() + 1); break;
        case 63:
            for (auto i : q)
                a += i % 2 == 0;
            cout << a;
            break;
        case 64:
            for (int i = 1; i < n; i++)
                a += q[i] > q[i - 1];
            cout << a;
            break;
        case 65:
            sort(q.begin(), q.end());
            cout << q[n - 2];
            break;
        case 66: cout << count(q.begin(), q.end(), *hi); break;
        case 69:
            for (int i = 0; i < n; i++) {
                b = i && q[i] == q[i - 1] ? b + 1 : 1;
                a = max(a, b);
            }
            cout << a;
            break;
        case 70:
            for (int i = 0; i < n; i += 2)
                cout << q[i] << " ";
            break;
        case 71:
            for (auto i : q)
                if (i % 2 == 0)
                    cout << i << " ";
            break;
        case 72:
            for (int i = 1; i < n; i++)
                if (q[i] > q[i - 1])
                    cout << q[i] << " ";
            break;
        case 73:
            for (int i = 1; i < n; i++)
                if (q[i] * q[i - 1] > 0) {
                    cout << q[i - 1] << " " << q[i];
                    break;
                }
            break;
        case 74:
            for (int i = 1; i < n - 1; i++)
                a += q[i] > max(q[i - 1], q[i + 1]);
            cout << a;
            break;
        case 75: cout << *hi << " " << hi - q.begin(); break;
        case 76: cout << set<I>(q.begin(), q.end()).size(); break;
        case 77:
            for (int i = 1; i < n; i += 2)
                swap(q[i], q[i - 1]);
            print(q);
            break;
        case 78:
            iter_swap(hi, min_element(q.begin(), q.end()));
            print(q);
            break;
        case 79:
            for (int i = 0; i < n; i++)
                a += count(q.begin(), q.begin() + i, q[i]);
            cout << a;
            break;
        case 80:
            for (auto i : q)
                if (count(q.begin(), q.end(), i) == 1)
                    cout << i << " ";
            break;
        }
        return 0;
    }
    switch (p) {
    case 1:
        cin >> a >> b >> c;
        cout << a + b + c;
        break;
    case 2:
        cin >> s;
        cout << "Hi " << s;
        break;
    case 3:
        cin >> a;
        cout << a * a;
        break;
    case 4:
        cin >> a >> b;
        cout << a * b / 2.;
        break;
    case 5:
        getline(cin, s);
        cout << "Hello, " << s << "!";
        break;
    case 6:
        cin >> a >> b;
        cout << b / a << '\n' << b % a;
        break;
    case 7:
        cin >> a;
        cout << "The next number for the number " << a << " is " << a + 1
             << ".\nThe previous number for the number " << a << " is " << a - 1 << ".";
        break;
    case 8:
        cin >> a >> b >> c >> d >> e >> f;
        cout << (d - a) * 3600 + (e - b) * 60 + f - c;
        break;
    case 9:
        cin >> a >> b >> c;
        cout << (a + 1) / 2 + (b + 1) / 2 + (c + 1) / 2;
        break;
    case 10:
        cin >> a;
        cout << a % 10;
        break;
    case 11:
        cin >> a;
        cout << a / 10 % 10;
        break;
    case 12:
        cin >> a;
        cout << a / 100 + a / 10 % 10 + a % 10;
        break;
    case 13:
        cin >> u;
        cout << setprecision(12) << u - floor(u);
        break;
    case 14:
        cin >> u;
        cout << I(u * 10 + 1e-9) % 10;
        break;
    case 15:
        cin >> a >> b;
        cout << (a + b - 1) / a;
        break;
    case 16:
        cin >> a;
        cout << a / 60 % 24 << " " << a % 60;
        break;
    case 17:
        cin >> a >> b >> c;
        a = (100 * a + b) * c;
        cout << a / 100 << " " << a % 100;
        break;
    case 18:
        cin >> a >> b >> c;
        cout << 30 * a + b * .5 + c / 120.;
        break;
    case 19:
        cin >> u;
        cout << setprecision(12) << fmod(u, 30) * 12;
        break;
    case 20:
        cin >> a >> b;
        cout << min(a, b);
        break;
    case 21:
        cin >> a;
        cout << (a > 0) - (a < 0);
        break;
    case 22:
        cin >> a >> b >> c;
        cout << min({a, b, c});
        break;
    case 23:
        cin >> a >> b >> c;
        cout << (a == b && b == c ? 3 : a == b || b == c || a == c ? 2 : 0);
        break;
    case 24:
    case 25:
    case 26:
    case 27:
    case 28:
    case 29:
        cin >> a >> b >> c >> d;
        x = abs(a - c);
        y = abs(b - d);
        yes(p == 24   ? x * y == 0
            : p == 25 ? (x + y) % 2 == 0
            : p == 26 ? max(x, y) == 1
            : p == 27 ? x == y
            : p == 28 ? x * y == 0 || x == y
                      : x * y == 2);
        break;
    case 30:
        cin >> a >> b >> c;
        yes(c < a * b && (c % a == 0 || c % b == 0));
        break;
    case 31:
        cin >> a;
        cout << (a % 400 == 0 || (a % 4 == 0 && a % 100 != 0) ? "LEAP" : "COMMON");
        break;
    case 32:
    case 33:
        cin >> a >> b;
        for (;; a += a < b ? 1 : -1) {
            cout << a << " ";
            if (a == b)
                break;
        }
        break;
    case 34:
    case 35:
        if (p == 35)
            cin >> n;
        while (cin >> x)
            a += x;
        cout << a;
        break;
    case 36:
        cin >> n;
        for (I i = 1; i <= n; i++)
            a += i * i * i;
        cout << a;
        break;
    case 37:
    case 39:
        cin >> n;
        a = 1;
        for (I i = 1; i <= n; i++) {
            a *= i;
            b += a;
        }
        cout << (p == 37 ? a : b);
        break;
    case 38:
        cin >> n;
        while (cin >> x)
            a += x == 0;
        cout << a;
        break;
    case 40:
        cin >> n;
        for (int i = 1; i <= n; i++) {
            s += to_string(i);
            cout << s << '\n';
        }
        break;
    case 41:
        cin >> n;
        a = n * (n + 1) / 2;
        while (cin >> x)
            a -= x;
        cout << a;
        break;
    case 54:
        cin >> n;
        for (I i = 1; i * i <= n; i++)
            cout << i * i << " ";
        break;
    case 55:
        cin >> n;
        for (a = 2; a * a <= n && n % a; a++) {
        }
        cout << (a * a <= n ? a : n);
        break;
    case 56:
        cin >> n;
        a = 1;
        while (a <= n / 2) {
            a *= 2;
            b++;
        }
        cout << b << " " << a;
        break;
    case 57:
        cin >> u >> v;
        a = 1;
        while (u < v) {
            u *= 1.1;
            a++;
        }
        cout << a;
        break;
    case 67:
    case 68:
    case 88:
        cin >> n;
        b = 1;
        while (p == 68 ? a < n : c < n) {
            tie(a, b) = make_pair(b, a + b);
            c++;
        }
        cout << (p == 68 ? (a == n ? c : -1) : a);
        break;
    case 81: {
        set<I> X, Y, D, E;
        while (cin >> a >> b) {
            X.insert(a);
            Y.insert(b);
            D.insert(a - b);
            E.insert(a + b);
        }
        yes(min({X.size(), Y.size(), D.size(), E.size()}) < 8);
        break;
    }
    case 82:
        cin >> n >> m;
        s = string(n, 'I');
        while (cin >> a >> b)
            fill(s.begin() + a - 1, s.begin() + b, '.');
        cout << s;
        break;
    case 83:
        cin >> u >> v >> w >> r;
        cout << hypot(u - w, v - r);
        break;
    case 84:
    case 86:
        cin >> u >> a;
        cout << power(u, a);
        break;
    case 85:
        getline(cin, s);
        for (int i = 0; i < s.size(); i++)
            if (!i || s[i - 1] == ' ')
                s[i] = toupper(s[i]);
        cout << s;
        break;
    case 87:
        while (cin >> a)
            q.push_back(a);
        for (auto i = q.rbegin(); i != q.rend(); i++)
            cout << *i << '\n';
        break;
    case 89:
        cin >> n >> m;
        while (cin >> x)
            q.push_back(x);
        a = max_element(q.begin(), q.end()) - q.begin();
        cout << a / m << " " << a % m;
        break;
    case 90:
    case 91:
    case 92:
    case 93:
        cin >> n;
        m = n;
        if (p == 91)
            cin >> m;
        for (int i = 0; i < n; i++) {
            for (int j = 0; j < m; j++) {
                if (j)
                    cout << " ";
                if (p == 90)
                    cout << (i == j || i + j == n - 1 || i == n / 2 || j == n / 2 ? '*' : '.');
                if (p == 91)
                    cout << ((i + j) % 2 ? '*' : '.');
                if (p == 92)
                    cout << abs(i - j);
                if (p == 93)
                    cout << (i + j < n - 1 ? 0 : i + j == n - 1 ? 1 : 2);
            }
            cout << '\n';
        }
        break;
    case 94:
    case 95:
    case 96: {
        cin >> n >> m;
        if (p == 96)
            cin >> k;
        vector<V> A(n, V(m)), B(m, V(k));
        for (auto &row : A)
            for (auto &h : row)
                cin >> h;
        if (p == 96) {
            for (auto &row : B)
                for (auto &h : row)
                    cin >> h;
        } else {
            cin >> a;
            if (p == 94)
                cin >> b;
        }
        for (auto &row : A) {
            if (p == 94)
                swap(row[a], row[b]);
            if (p == 95)
                for (auto &h : row)
                    h *= a;
            if (p == 96) {
                V out(k);
                for (int i = 0; i < k; i++)
                    for (int j = 0; j < m; j++)
                        out[i] += row[j] * B[j][i];
                print(out);
            } else
                print(row);
        }
        break;
    }
    case 97:
    case 98:
    case 99:
    case 100:
    case 101: {
        set<I> A, B;
        if (p == 101) {
            cin >> n >> m;
            while (n--) {
                cin >> x;
                A.insert(x);
            }
            while (m--) {
                cin >> x;
                B.insert(x);
            }
        } else {
            getline(cin, s);
            istringstream line(s);
            while (line >> x) {
                if (p == 100)
                    yes(A.count(x));
                A.insert(x);
            }
            while (cin >> x)
                B.insert(x);
        }
        V common, left, right;
        for (auto i : A)
            (B.count(i) ? common : left).push_back(i);
        for (auto i : B)
            if (!A.count(i))
                right.push_back(i);
        if (p == 97)
            cout << A.size();
        if (p == 98)
            cout << common.size();
        if (p == 99)
            print(common);
        if (p == 101)
            for (auto &group : {common, left, right}) {
                cout << group.size() << '\n';
                if (group.empty())
                    cout << '\n';
                for (auto i : group)
                    cout << i << '\n';
            }
        break;
    }
    case 103: {
        cin >> n;
        cin.ignore();
        set<I> possible;
        for (int i = 1; i <= n; i++)
            possible.insert(i);
        while (getline(cin, s) && s != "HELP") {
            istringstream line(s);
            set<I> guess;
            while (line >> x)
                guess.insert(x);
            getline(cin, t);
            for (int i = 1; i <= n; i++)
                if (bool(guess.count(i)) != (t == "YES"))
                    possible.erase(i);
        }
        for (auto i : possible)
            cout << i << " ";
        break;
    }
    case 102:
    case 104:
    case 105:
    case 107:
    case 108:
    case 111: {
        map<string, int> counts;
        if (p != 105)
            cin >> n;
        if (p == 104) {
            for (int i = 0; i < n; i++) {
                cin >> m;
                while (m--) {
                    cin >> s;
                    counts[s]++;
                }
            }
            for (auto &[word, num] : counts)
                a += num == n;
            cout << a << '\n';
            for (auto &[word, num] : counts)
                if (num == n)
                    cout << word << '\n';
            cout << counts.size() << '\n';
            for (auto &[word, num] : counts)
                cout << word << '\n';
            break;
        }
        while (cin >> s) {
            if (p == 105)
                cout << counts[s] << " ";
            a = 1;
            if (p == 107)
                cin >> a;
            counts[s] += a;
        }
        if (p == 102)
            cout << counts.size();
        set<pair<int, string>> rank;
        for (auto &[word, num] : counts) {
            if (p == 107)
                cout << word << " " << num << '\n';
            rank.insert({-num, word});
        }
        if (p == 108)
            cout << rank.begin()->second;
        if (p == 111)
            for (auto &item : rank)
                cout << item.second << '\n';
        break;
    }
    case 106:
    case 109:
    case 110: {
        map<string, string> dict;
        cin >> n;
        while (n--) {
            cin >> s;
            if (p == 106) {
                cin >> t;
                dict[s] = t;
                dict[t] = s;
            }
            if (p == 109)
                getline(cin, dict[s]);
            if (p == 110) {
                getline(cin, t);
                istringstream line(t);
                while (line >> t)
                    dict[t] = s;
            }
        }
        if (p == 106) {
            cin >> s;
            cout << dict[s];
            break;
        }
        cin >> m;
        while (m--) {
            if (p == 110) {
                cin >> s;
                cout << dict[s] << '\n';
            } else {
                cin >> s >> t;
                char op = s == "read" ? 'R' : s == "write" ? 'W' : 'X';
                cout << (dict[t].find(op) == string::npos ? "Access denied" : "OK") << '\n';
            }
        }
        break;
    }
    case 112: {
        map<string, set<string>> dict;
        cin >> n;
        while (n--) {
            cin >> s >> t;
            getline(cin, t);
            replace(t.begin(), t.end(), ',', ' ');
            istringstream line(t);
            while (line >> t)
                dict[t].insert(s);
        }
        cout << dict.size() << '\n';
        for (auto &[word, translations] : dict) {
            cout << word << " - ";
            string sep;
            for (auto &item : translations) {
                cout << sep << item;
                sep = ", ";
            }
            cout << '\n';
        }
        break;
    }
    case 113: {
        cin >> a >> b >> s >> d;
        I *jar = s == "L" ? &a : &b;
        *jar += d;
        cout << a << " " << b;
        break;
    }
    case 114: {
        cin >> a >> b >> s;
        I *light = &a;
        for (char h : s) {
            I *other = light == &a ? &b : &a;
            if (h == 'S')
                light = other;
            if (h == '+')
                ++*light;
            if (h == 'C')
                *light = *other;
        }
        cout << a << " " << b << " " << (light == &a ? "A" : "B");
        break;
    }
    case 115: {
        cin >> n;
        q.resize(n);
        for (auto &i : q)
            cin >> i;
        cin >> x >> y;
        auto sip = [](I *h, I limit) {
            I taken = min(*h, limit);
            *h -= taken;
            return taken;
        };
        a = sip(&q[x - 1], 3);
        b = sip(&q[y - 1], 2);
        cout << a << " " << b << '\n';
        print(q);
        break;
    }
    case 116: {
        cin >> n >> k;
        q.resize(n);
        for (auto &i : q)
            cin >> i;
        I *first = nullptr;
        for (auto &i : q)
            if (i < k) {
                first = &i;
                break;
            }
        if (first) {
            cout << *first << '\n';
            *first = k;
        } else
            cout << "SAFE\n";
        print(q);
        break;
    }
    case 117:
        cin >> n;
        while (n--) {
            cin >> m;
            while (m--) {
                cin >> a;
                q.push_back(a);
            }
            if (q.empty() || !*max_element(q.begin(), q.end()))
                cout << "REST\n";
            else {
                I *best = &*max_element(q.begin(), q.end());
                cout << best - q.data() + 1 << " " << --*best << '\n';
            }
        }
        break;
    }
}
