const MINIMIZE_BOX_SVG = '<svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" class="inline-block"><polyline points="4 14 10 14 10 20"/><polyline points="20 10 14 10 14 4"/><line x1="14" y1="10" x2="21" y2="3"/><line x1="3" y1="21" x2="10" y2="14"/></svg>';
const EXPAND_BOX_SVG = '<svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" class="inline-block"><path d="M8 3H5a2 2 0 0 0-2 2v3"/><path d="M16 3h3a2 2 0 0 1 2 2v3"/><path d="M8 21H5a2 2 0 0 1-2-2v-3"/><path d="M16 21h3a2 2 0 0 0 2-2v-3"/></svg>';
let currentAuthorityKey = 'GATE';
let currentStreamKey = '';
const selectedStreamByAuthority = {};
let activeReaderToken = 0;
let isReaderExpandedOnlyPaper = false;
let isOpeningSharedPyq = false;
const COMPREHENSIVE_AUTHORITY_CATALOG = {
  "GATE": {
    "label": "GATE",
    "title": "GATE · IIT Guwahati archive",
    "desc": "Compare the paper code and session to the master key before marking. These links open the original PDFs on the institute website.",
    "subStreams": {
      "CE": [
        {
          "exam": "GATE 2026 · CE-1",
          "year": "2026",
          "source": "https://gate2026.iitg.ac.in/doc/download/2026/QPs/CE_1.pdf",
          "documentType": "official question paper",
          "permission": "link only",
          "availability": "PDF header checked",
          "index": "https://gate2026.iitg.ac.in/QPs-answer-keys.html"
        },
        {
          "exam": "GATE 2026 · CE-2",
          "year": "2026",
          "source": "https://gate2026.iitg.ac.in/doc/download/2026/QPs/CE_2.pdf",
          "documentType": "official question paper",
          "permission": "link only",
          "availability": "PDF header checked",
          "index": "https://gate2026.iitg.ac.in/QPs-answer-keys.html"
        },
        {
          "exam": "GATE 2025 · CE-1",
          "year": "2025",
          "source": "https://gate2026.iitg.ac.in/doc/download/2025/CE12025.pdf",
          "documentType": "official question paper",
          "permission": "link only",
          "availability": "PDF header checked",
          "index": "https://gate2026.iitg.ac.in/download.html"
        },
        {
          "exam": "GATE 2025 · CE-2",
          "year": "2025",
          "source": "https://gate2026.iitg.ac.in/doc/download/2025/CE22025.pdf",
          "documentType": "official question paper",
          "permission": "link only",
          "availability": "PDF header checked",
          "index": "https://gate2026.iitg.ac.in/download.html"
        },
        {
          "exam": "GATE 2024 · CE-1",
          "year": "2024",
          "source": "https://gate2026.iitg.ac.in/doc/download/2024/CE124S3.pdf",
          "documentType": "official question paper",
          "permission": "link only",
          "availability": "PDF header checked",
          "index": "https://gate2026.iitg.ac.in/download.html"
        },
        {
          "exam": "GATE 2024 · CE-2",
          "year": "2024",
          "source": "https://gate2026.iitg.ac.in/doc/download/2024/CE224S4.pdf",
          "documentType": "official question paper",
          "permission": "link only",
          "availability": "PDF header checked",
          "index": "https://gate2026.iitg.ac.in/download.html"
        },
        {
          "exam": "GATE 2023 · CE-1",
          "year": "2023",
          "source": "https://gate2026.iitg.ac.in/doc/download/2023/ce1_2023.pdf",
          "documentType": "official question paper",
          "permission": "link only",
          "availability": "PDF header checked",
          "index": "https://gate2026.iitg.ac.in/download.html"
        },
        {
          "exam": "GATE 2023 · CE-2",
          "year": "2023",
          "source": "https://gate2026.iitg.ac.in/doc/download/2023/ce2_2023.pdf",
          "documentType": "official question paper",
          "permission": "link only",
          "availability": "PDF header checked",
          "index": "https://gate2026.iitg.ac.in/download.html"
        },
        {
          "exam": "GATE 2022 · CE",
          "year": "2022",
          "source": "https://gate2026.iitg.ac.in/doc/download/2022/ce_2022.pdf",
          "documentType": "official question paper",
          "permission": "link only",
          "availability": "PDF header checked",
          "index": "https://gate2026.iitg.ac.in/download.html"
        },
        {
          "exam": "GATE 2021 · CE",
          "year": "2021",
          "source": "https://gate2026.iitg.ac.in/doc/download/2021/ce_2021.pdf",
          "documentType": "official question paper",
          "permission": "link only",
          "availability": "PDF header checked",
          "index": "https://gate2026.iitg.ac.in/download.html"
        },
        {
          "exam": "GATE 2020 · CE",
          "year": "2020",
          "source": "https://gate2026.iitg.ac.in/doc/download/2020/ce_2020.pdf",
          "documentType": "official question paper",
          "permission": "link only",
          "availability": "PDF header checked",
          "index": "https://gate2026.iitg.ac.in/download.html"
        },
        {
          "exam": "GATE 2019 · CE",
          "year": "2019",
          "source": "https://gate2026.iitg.ac.in/doc/download/2019/ce_2019.pdf",
          "documentType": "official question paper",
          "permission": "link only",
          "availability": "PDF header checked",
          "index": "https://gate2026.iitg.ac.in/download.html"
        }
      ],
      "CH": [
        {
          "exam": "GATE 2026 · CH",
          "year": "2026",
          "source": "https://gate2026.iitg.ac.in/doc/download/2026/QPs/CH.pdf",
          "documentType": "official question paper",
          "permission": "link only",
          "availability": "PDF header checked",
          "index": "https://gate2026.iitg.ac.in/QPs-answer-keys.html"
        },
        {
          "exam": "GATE 2025 · CH",
          "year": "2025",
          "source": "https://gate2026.iitg.ac.in/doc/download/2025/CH2025.pdf",
          "documentType": "official question paper",
          "permission": "link only",
          "availability": "PDF header checked",
          "index": "https://gate2026.iitg.ac.in/download.html"
        },
        {
          "exam": "GATE 2024 · CH",
          "year": "2024",
          "source": "https://gate2026.iitg.ac.in/doc/download/2024/CH24S3.pdf",
          "documentType": "official question paper",
          "permission": "link only",
          "availability": "PDF header checked",
          "index": "https://gate2026.iitg.ac.in/download.html"
        },
        {
          "exam": "GATE 2023 · CH",
          "year": "2023",
          "source": "https://gate2026.iitg.ac.in/doc/download/2023/ch_2023.pdf",
          "documentType": "official question paper",
          "permission": "link only",
          "availability": "PDF header checked",
          "index": "https://gate2026.iitg.ac.in/download.html"
        },
        {
          "exam": "GATE 2022 · CH",
          "year": "2022",
          "source": "https://gate2026.iitg.ac.in/doc/download/2022/ch_2022.pdf",
          "documentType": "official question paper",
          "permission": "link only",
          "availability": "PDF header checked",
          "index": "https://gate2026.iitg.ac.in/download.html"
        },
        {
          "exam": "GATE 2021 · CH",
          "year": "2021",
          "source": "https://gate2026.iitg.ac.in/doc/download/2021/ch_2021.pdf",
          "documentType": "official question paper",
          "permission": "link only",
          "availability": "PDF header checked",
          "index": "https://gate2026.iitg.ac.in/download.html"
        },
        {
          "exam": "GATE 2020 · CH",
          "year": "2020",
          "source": "https://gate2026.iitg.ac.in/doc/download/2020/ch_2020.pdf",
          "documentType": "official question paper",
          "permission": "link only",
          "availability": "PDF header checked",
          "index": "https://gate2026.iitg.ac.in/download.html"
        },
        {
          "exam": "GATE 2019 · CH",
          "year": "2019",
          "source": "https://gate2026.iitg.ac.in/doc/download/2019/ch_2019.pdf",
          "documentType": "official question paper",
          "permission": "link only",
          "availability": "PDF header checked",
          "index": "https://gate2026.iitg.ac.in/download.html"
        }
      ],
      "CS": [
        {
          "exam": "GATE 2026 · CS-1",
          "year": "2026",
          "source": "https://gate2026.iitg.ac.in/doc/download/2026/QPs/CS1.pdf",
          "documentType": "official question paper",
          "permission": "link only",
          "availability": "PDF header checked",
          "index": "https://gate2026.iitg.ac.in/QPs-answer-keys.html"
        },
        {
          "exam": "GATE 2026 · CS-2",
          "year": "2026",
          "source": "https://gate2026.iitg.ac.in/doc/download/2026/QPs/CS2.pdf",
          "documentType": "official question paper",
          "permission": "link only",
          "availability": "PDF header checked",
          "index": "https://gate2026.iitg.ac.in/QPs-answer-keys.html"
        },
        {
          "exam": "GATE 2025 · CS-1",
          "year": "2025",
          "source": "https://gate2026.iitg.ac.in/doc/download/2025/CS12025.pdf",
          "documentType": "official question paper",
          "permission": "link only",
          "availability": "PDF header checked",
          "index": "https://gate2026.iitg.ac.in/download.html"
        },
        {
          "exam": "GATE 2025 · CS-2",
          "year": "2025",
          "source": "https://gate2026.iitg.ac.in/doc/download/2025/CS22025.pdf",
          "documentType": "official question paper",
          "permission": "link only",
          "availability": "PDF header checked",
          "index": "https://gate2026.iitg.ac.in/download.html"
        },
        {
          "exam": "GATE 2024 · CS-1",
          "year": "2024",
          "source": "https://gate2026.iitg.ac.in/doc/download/2024/CS124S5.pdf",
          "documentType": "official question paper",
          "permission": "link only",
          "availability": "PDF header checked",
          "index": "https://gate2026.iitg.ac.in/download.html"
        },
        {
          "exam": "GATE 2024 · CS-2",
          "year": "2024",
          "source": "https://gate2026.iitg.ac.in/doc/download/2024/CS224S6.pdf",
          "documentType": "official question paper",
          "permission": "link only",
          "availability": "PDF header checked",
          "index": "https://gate2026.iitg.ac.in/download.html"
        },
        {
          "exam": "GATE 2023 · CS",
          "year": "2023",
          "source": "https://gate2026.iitg.ac.in/doc/download/2023/cs_2023.pdf",
          "documentType": "official question paper",
          "permission": "link only",
          "availability": "PDF header checked",
          "index": "https://gate2026.iitg.ac.in/download.html"
        },
        {
          "exam": "GATE 2022 · CS",
          "year": "2022",
          "source": "https://gate2026.iitg.ac.in/doc/download/2022/cs_2022.pdf",
          "documentType": "official question paper",
          "permission": "link only",
          "availability": "PDF header checked",
          "index": "https://gate2026.iitg.ac.in/download.html"
        },
        {
          "exam": "GATE 2021 · CS",
          "year": "2021",
          "source": "https://gate2026.iitg.ac.in/doc/download/2021/cs_2021.pdf",
          "documentType": "official question paper",
          "permission": "link only",
          "availability": "PDF header checked",
          "index": "https://gate2026.iitg.ac.in/download.html"
        },
        {
          "exam": "GATE 2020 · CS",
          "year": "2020",
          "source": "https://gate2026.iitg.ac.in/doc/download/2020/cs_2020.pdf",
          "documentType": "official question paper",
          "permission": "link only",
          "availability": "PDF header checked",
          "index": "https://gate2026.iitg.ac.in/download.html"
        },
        {
          "exam": "GATE 2019 · CS",
          "year": "2019",
          "source": "https://gate2026.iitg.ac.in/doc/download/2019/cs_2019.pdf",
          "documentType": "official question paper",
          "permission": "link only",
          "availability": "PDF header checked",
          "index": "https://gate2026.iitg.ac.in/download.html"
        }
      ],
      "EC": [
        {
          "exam": "GATE 2026 · EC",
          "year": "2026",
          "source": "https://gate2026.iitg.ac.in/doc/download/2026/QPs/EC.pdf",
          "documentType": "official question paper",
          "permission": "link only",
          "availability": "PDF header checked",
          "index": "https://gate2026.iitg.ac.in/QPs-answer-keys.html"
        },
        {
          "exam": "GATE 2025 · EC",
          "year": "2025",
          "source": "https://gate2026.iitg.ac.in/doc/download/2025/EC2025.pdf",
          "documentType": "official question paper",
          "permission": "link only",
          "availability": "PDF header checked",
          "index": "https://gate2026.iitg.ac.in/download.html"
        },
        {
          "exam": "GATE 2024 · EC",
          "year": "2024",
          "source": "https://gate2026.iitg.ac.in/doc/download/2024/EC24S7.pdf",
          "documentType": "official question paper",
          "permission": "link only",
          "availability": "PDF header checked",
          "index": "https://gate2026.iitg.ac.in/download.html"
        },
        {
          "exam": "GATE 2023 · EC",
          "year": "2023",
          "source": "https://gate2026.iitg.ac.in/doc/download/2023/ec_2023.pdf",
          "documentType": "official question paper",
          "permission": "link only",
          "availability": "PDF header checked",
          "index": "https://gate2026.iitg.ac.in/download.html"
        },
        {
          "exam": "GATE 2022 · EC",
          "year": "2022",
          "source": "https://gate2026.iitg.ac.in/doc/download/2022/ec_2022.pdf",
          "documentType": "official question paper",
          "permission": "link only",
          "availability": "PDF header checked",
          "index": "https://gate2026.iitg.ac.in/download.html"
        },
        {
          "exam": "GATE 2021 · EC",
          "year": "2021",
          "source": "https://gate2026.iitg.ac.in/doc/download/2021/ec_2021.pdf",
          "documentType": "official question paper",
          "permission": "link only",
          "availability": "PDF header checked",
          "index": "https://gate2026.iitg.ac.in/download.html"
        },
        {
          "exam": "GATE 2020 · EC",
          "year": "2020",
          "source": "https://gate2026.iitg.ac.in/doc/download/2020/ec_2020.pdf",
          "documentType": "official question paper",
          "permission": "link only",
          "availability": "PDF header checked",
          "index": "https://gate2026.iitg.ac.in/download.html"
        },
        {
          "exam": "GATE 2019 · EC",
          "year": "2019",
          "source": "https://gate2026.iitg.ac.in/doc/download/2019/ec_2019.pdf",
          "documentType": "official question paper",
          "permission": "link only",
          "availability": "PDF header checked",
          "index": "https://gate2026.iitg.ac.in/download.html"
        }
      ],
      "EE": [
        {
          "exam": "GATE 2026 · EE",
          "year": "2026",
          "source": "https://gate2026.iitg.ac.in/doc/download/2026/QPs/EE.pdf",
          "documentType": "official question paper",
          "permission": "link only",
          "availability": "PDF header checked",
          "index": "https://gate2026.iitg.ac.in/QPs-answer-keys.html"
        },
        {
          "exam": "GATE 2025 · EE",
          "year": "2025",
          "source": "https://gate2026.iitg.ac.in/doc/download/2025/EE2025.pdf",
          "documentType": "official question paper",
          "permission": "link only",
          "availability": "PDF header checked",
          "index": "https://gate2026.iitg.ac.in/download.html"
        },
        {
          "exam": "GATE 2024 · EE",
          "year": "2024",
          "source": "https://gate2026.iitg.ac.in/doc/download/2024/EE24S8.pdf",
          "documentType": "official question paper",
          "permission": "link only",
          "availability": "PDF header checked",
          "index": "https://gate2026.iitg.ac.in/download.html"
        },
        {
          "exam": "GATE 2023 · EE",
          "year": "2023",
          "source": "https://gate2026.iitg.ac.in/doc/download/2023/ee_2023.pdf",
          "documentType": "official question paper",
          "permission": "link only",
          "availability": "PDF header checked",
          "index": "https://gate2026.iitg.ac.in/download.html"
        },
        {
          "exam": "GATE 2022 · EE",
          "year": "2022",
          "source": "https://gate2026.iitg.ac.in/doc/download/2022/ee_2022.pdf",
          "documentType": "official question paper",
          "permission": "link only",
          "availability": "PDF header checked",
          "index": "https://gate2026.iitg.ac.in/download.html"
        },
        {
          "exam": "GATE 2021 · EE",
          "year": "2021",
          "source": "https://gate2026.iitg.ac.in/doc/download/2021/ee_2021.pdf",
          "documentType": "official question paper",
          "permission": "link only",
          "availability": "PDF header checked",
          "index": "https://gate2026.iitg.ac.in/download.html"
        },
        {
          "exam": "GATE 2020 · EE",
          "year": "2020",
          "source": "https://gate2026.iitg.ac.in/doc/download/2020/ee_2020.pdf",
          "documentType": "official question paper",
          "permission": "link only",
          "availability": "PDF header checked",
          "index": "https://gate2026.iitg.ac.in/download.html"
        },
        {
          "exam": "GATE 2019 · EE",
          "year": "2019",
          "source": "https://gate2026.iitg.ac.in/doc/download/2019/ee_2019.pdf",
          "documentType": "official question paper",
          "permission": "link only",
          "availability": "PDF header checked",
          "index": "https://gate2026.iitg.ac.in/download.html"
        }
      ],
      "IN": [
        {
          "exam": "GATE 2026 · IN",
          "year": "2026",
          "source": "https://gate2026.iitg.ac.in/doc/download/2026/QPs/IN.pdf",
          "documentType": "official question paper",
          "permission": "link only",
          "availability": "PDF header checked",
          "index": "https://gate2026.iitg.ac.in/QPs-answer-keys.html"
        },
        {
          "exam": "GATE 2025 · IN",
          "year": "2025",
          "source": "https://gate2026.iitg.ac.in/doc/download/2025/IN2025.pdf",
          "documentType": "official question paper",
          "permission": "link only",
          "availability": "PDF header checked",
          "index": "https://gate2026.iitg.ac.in/download.html"
        },
        {
          "exam": "GATE 2024 · IN",
          "year": "2024",
          "source": "https://gate2026.iitg.ac.in/doc/download/2024/IN24S4.pdf",
          "documentType": "official question paper",
          "permission": "link only",
          "availability": "PDF header checked",
          "index": "https://gate2026.iitg.ac.in/download.html"
        },
        {
          "exam": "GATE 2023 · IN",
          "year": "2023",
          "source": "https://gate2026.iitg.ac.in/doc/download/2023/in_2023.pdf",
          "documentType": "official question paper",
          "permission": "link only",
          "availability": "PDF header checked",
          "index": "https://gate2026.iitg.ac.in/download.html"
        },
        {
          "exam": "GATE 2022 · IN",
          "year": "2022",
          "source": "https://gate2026.iitg.ac.in/doc/download/2022/in_2022.pdf",
          "documentType": "official question paper",
          "permission": "link only",
          "availability": "PDF header checked",
          "index": "https://gate2026.iitg.ac.in/download.html"
        },
        {
          "exam": "GATE 2021 · IN",
          "year": "2021",
          "source": "https://gate2026.iitg.ac.in/doc/download/2021/in_2021.pdf",
          "documentType": "official question paper",
          "permission": "link only",
          "availability": "PDF header checked",
          "index": "https://gate2026.iitg.ac.in/download.html"
        },
        {
          "exam": "GATE 2020 · IN",
          "year": "2020",
          "source": "https://gate2026.iitg.ac.in/doc/download/2020/in_2020.pdf",
          "documentType": "official question paper",
          "permission": "link only",
          "availability": "PDF header checked",
          "index": "https://gate2026.iitg.ac.in/download.html"
        },
        {
          "exam": "GATE 2019 · IN",
          "year": "2019",
          "source": "https://gate2026.iitg.ac.in/doc/download/2019/in_2019.pdf",
          "documentType": "official question paper",
          "permission": "link only",
          "availability": "PDF header checked",
          "index": "https://gate2026.iitg.ac.in/download.html"
        }
      ],
      "ME": [
        {
          "exam": "GATE 2026 · ME",
          "year": "2026",
          "source": "https://gate2026.iitg.ac.in/doc/download/2026/QPs/ME.pdf",
          "documentType": "official question paper",
          "permission": "link only",
          "availability": "PDF header checked",
          "index": "https://gate2026.iitg.ac.in/QPs-answer-keys.html"
        },
        {
          "exam": "GATE 2025 · ME",
          "year": "2025",
          "source": "https://gate2026.iitg.ac.in/doc/download/2025/ME2025.pdf",
          "documentType": "official question paper",
          "permission": "link only",
          "availability": "PDF header checked",
          "index": "https://gate2026.iitg.ac.in/download.html"
        },
        {
          "exam": "GATE 2024 · ME",
          "year": "2024",
          "source": "https://gate2026.iitg.ac.in/doc/download/2024/ME24S2.pdf",
          "documentType": "official question paper",
          "permission": "link only",
          "availability": "PDF header checked",
          "index": "https://gate2026.iitg.ac.in/download.html"
        },
        {
          "exam": "GATE 2023 · ME",
          "year": "2023",
          "source": "https://gate2026.iitg.ac.in/doc/download/2023/me_2023.pdf",
          "documentType": "official question paper",
          "permission": "link only",
          "availability": "PDF header checked",
          "index": "https://gate2026.iitg.ac.in/download.html"
        },
        {
          "exam": "GATE 2022 · ME",
          "year": "2022",
          "source": "https://gate2026.iitg.ac.in/doc/download/2022/me_2022.pdf",
          "documentType": "official question paper",
          "permission": "link only",
          "availability": "PDF header checked",
          "index": "https://gate2026.iitg.ac.in/download.html"
        },
        {
          "exam": "GATE 2021 · ME",
          "year": "2021",
          "source": "https://gate2026.iitg.ac.in/doc/download/2021/me_2021.pdf",
          "documentType": "official question paper",
          "permission": "link only",
          "availability": "PDF header checked",
          "index": "https://gate2026.iitg.ac.in/download.html"
        },
        {
          "exam": "GATE 2020 · ME",
          "year": "2020",
          "source": "https://gate2026.iitg.ac.in/doc/download/2020/me_2020.pdf",
          "documentType": "official question paper",
          "permission": "link only",
          "availability": "PDF header checked",
          "index": "https://gate2026.iitg.ac.in/download.html"
        },
        {
          "exam": "GATE 2019 · ME",
          "year": "2019",
          "source": "https://gate2026.iitg.ac.in/doc/download/2019/me_2019.pdf",
          "documentType": "official question paper",
          "permission": "link only",
          "availability": "PDF header checked",
          "index": "https://gate2026.iitg.ac.in/download.html"
        }
      ],
      "AE": [
        {
          "exam": "GATE 2026 · AE",
          "year": "2026",
          "source": "https://gate2026.iitg.ac.in/doc/download/2026/QPs/AE.pdf",
          "documentType": "official question paper",
          "permission": "link only",
          "availability": "PDF header checked",
          "index": "https://gate2026.iitg.ac.in/QPs-answer-keys.html"
        }
      ],
      "AG": [
        {
          "exam": "GATE 2026 · AG",
          "year": "2026",
          "source": "https://gate2026.iitg.ac.in/doc/download/2026/QPs/AG.pdf",
          "documentType": "official question paper",
          "permission": "link only",
          "availability": "PDF header checked",
          "index": "https://gate2026.iitg.ac.in/QPs-answer-keys.html"
        }
      ],
      "MA": [
        {
          "exam": "GATE 2026 · MA",
          "year": "2026",
          "source": "https://gate2026.iitg.ac.in/doc/download/2026/QPs/MA.pdf",
          "documentType": "official question paper",
          "permission": "link only",
          "availability": "PDF header checked",
          "index": "https://gate2026.iitg.ac.in/QPs-answer-keys.html"
        }
      ],
      "AR": [
        {
          "exam": "GATE 2026 · AR",
          "year": "2026",
          "source": "https://gate2026.iitg.ac.in/doc/download/2026/QPs/AR.pdf",
          "documentType": "official question paper",
          "permission": "link only",
          "availability": "PDF header checked",
          "index": "https://gate2026.iitg.ac.in/QPs-answer-keys.html"
        }
      ],
      "BM": [
        {
          "exam": "GATE 2026 · BM",
          "year": "2026",
          "source": "https://gate2026.iitg.ac.in/doc/download/2026/QPs/BM.pdf",
          "documentType": "official question paper",
          "permission": "link only",
          "availability": "PDF header checked",
          "index": "https://gate2026.iitg.ac.in/QPs-answer-keys.html"
        }
      ],
      "MN": [
        {
          "exam": "GATE 2026 · MN",
          "year": "2026",
          "source": "https://gate2026.iitg.ac.in/doc/download/2026/QPs/MN.pdf",
          "documentType": "official question paper",
          "permission": "link only",
          "availability": "PDF header checked",
          "index": "https://gate2026.iitg.ac.in/QPs-answer-keys.html"
        }
      ],
      "BT": [
        {
          "exam": "GATE 2026 · BT",
          "year": "2026",
          "source": "https://gate2026.iitg.ac.in/doc/download/2026/QPs/BT.pdf",
          "documentType": "official question paper",
          "permission": "link only",
          "availability": "PDF header checked",
          "index": "https://gate2026.iitg.ac.in/QPs-answer-keys.html"
        }
      ],
      "MT": [
        {
          "exam": "GATE 2026 · MT",
          "year": "2026",
          "source": "https://gate2026.iitg.ac.in/doc/download/2026/QPs/MT.pdf",
          "documentType": "official question paper",
          "permission": "link only",
          "availability": "PDF header checked",
          "index": "https://gate2026.iitg.ac.in/QPs-answer-keys.html"
        }
      ],
      "NM": [
        {
          "exam": "GATE 2026 · NM",
          "year": "2026",
          "source": "https://gate2026.iitg.ac.in/doc/download/2026/QPs/NM.pdf",
          "documentType": "official question paper",
          "permission": "link only",
          "availability": "PDF header checked",
          "index": "https://gate2026.iitg.ac.in/QPs-answer-keys.html"
        }
      ],
      "PE": [
        {
          "exam": "GATE 2026 · PE",
          "year": "2026",
          "source": "https://gate2026.iitg.ac.in/doc/download/2026/QPs/PE.pdf",
          "documentType": "official question paper",
          "permission": "link only",
          "availability": "PDF header checked",
          "index": "https://gate2026.iitg.ac.in/QPs-answer-keys.html"
        }
      ],
      "PH": [
        {
          "exam": "GATE 2026 · PH",
          "year": "2026",
          "source": "https://gate2026.iitg.ac.in/doc/download/2026/QPs/PH.pdf",
          "documentType": "official question paper",
          "permission": "link only",
          "availability": "PDF header checked",
          "index": "https://gate2026.iitg.ac.in/QPs-answer-keys.html"
        }
      ],
      "PI": [
        {
          "exam": "GATE 2026 · PI",
          "year": "2026",
          "source": "https://gate2026.iitg.ac.in/doc/download/2026/QPs/PI.pdf",
          "documentType": "official question paper",
          "permission": "link only",
          "availability": "PDF header checked",
          "index": "https://gate2026.iitg.ac.in/QPs-answer-keys.html"
        }
      ],
      "ST": [
        {
          "exam": "GATE 2026 · ST",
          "year": "2026",
          "source": "https://gate2026.iitg.ac.in/doc/download/2026/QPs/ST.pdf",
          "documentType": "official question paper",
          "permission": "link only",
          "availability": "PDF header checked",
          "index": "https://gate2026.iitg.ac.in/QPs-answer-keys.html"
        }
      ],
      "CY": [
        {
          "exam": "GATE 2026 · CY",
          "year": "2026",
          "source": "https://gate2026.iitg.ac.in/doc/download/2026/QPs/CY.pdf",
          "documentType": "official question paper",
          "permission": "link only",
          "availability": "PDF header checked",
          "index": "https://gate2026.iitg.ac.in/QPs-answer-keys.html"
        }
      ],
      "TF": [
        {
          "exam": "GATE 2026 · TF",
          "year": "2026",
          "source": "https://gate2026.iitg.ac.in/doc/download/2026/QPs/TF.pdf",
          "documentType": "official question paper",
          "permission": "link only",
          "availability": "PDF header checked",
          "index": "https://gate2026.iitg.ac.in/QPs-answer-keys.html"
        }
      ],
      "DA": [
        {
          "exam": "GATE 2026 · DA",
          "year": "2026",
          "source": "https://gate2026.iitg.ac.in/doc/download/2026/QPs/DA.pdf",
          "documentType": "official question paper",
          "permission": "link only",
          "availability": "PDF header checked",
          "index": "https://gate2026.iitg.ac.in/QPs-answer-keys.html"
        }
      ],
      "XE": [
        {
          "exam": "GATE 2026 · XE",
          "year": "2026",
          "source": "https://gate2026.iitg.ac.in/doc/download/2026/QPs/XE.pdf",
          "documentType": "official question paper",
          "permission": "link only",
          "availability": "PDF header checked",
          "index": "https://gate2026.iitg.ac.in/QPs-answer-keys.html"
        }
      ],
      "XH-C1": [
        {
          "exam": "GATE 2026 · XH-C1",
          "year": "2026",
          "source": "https://gate2026.iitg.ac.in/doc/download/2026/QPs/XH-C1.pdf",
          "documentType": "official question paper",
          "permission": "link only",
          "availability": "PDF header checked",
          "index": "https://gate2026.iitg.ac.in/QPs-answer-keys.html"
        }
      ],
      "XH-C2": [
        {
          "exam": "GATE 2026 · XH-C2",
          "year": "2026",
          "source": "https://gate2026.iitg.ac.in/doc/download/2026/QPs/XH-C2.pdf",
          "documentType": "official question paper",
          "permission": "link only",
          "availability": "PDF header checked",
          "index": "https://gate2026.iitg.ac.in/QPs-answer-keys.html"
        }
      ],
      "ES": [
        {
          "exam": "GATE 2026 · ES",
          "year": "2026",
          "source": "https://gate2026.iitg.ac.in/doc/download/2026/QPs/ES.pdf",
          "documentType": "official question paper",
          "permission": "link only",
          "availability": "PDF header checked",
          "index": "https://gate2026.iitg.ac.in/QPs-answer-keys.html"
        }
      ],
      "XH-C3": [
        {
          "exam": "GATE 2026 · XH-C3",
          "year": "2026",
          "source": "https://gate2026.iitg.ac.in/doc/download/2026/QPs/XH-C3.pdf",
          "documentType": "official question paper",
          "permission": "link only",
          "availability": "PDF header checked",
          "index": "https://gate2026.iitg.ac.in/QPs-answer-keys.html"
        }
      ],
      "EY": [
        {
          "exam": "GATE 2026 · EY",
          "year": "2026",
          "source": "https://gate2026.iitg.ac.in/doc/download/2026/QPs/EY.pdf",
          "documentType": "official question paper",
          "permission": "link only",
          "availability": "PDF header checked",
          "index": "https://gate2026.iitg.ac.in/QPs-answer-keys.html"
        }
      ],
      "XH-C4": [
        {
          "exam": "GATE 2026 · XH-C4",
          "year": "2026",
          "source": "https://gate2026.iitg.ac.in/doc/download/2026/QPs/XH-C4.pdf",
          "documentType": "official question paper",
          "permission": "link only",
          "availability": "PDF header checked",
          "index": "https://gate2026.iitg.ac.in/QPs-answer-keys.html"
        }
      ],
      "GE": [
        {
          "exam": "GATE 2026 · GE",
          "year": "2026",
          "source": "https://gate2026.iitg.ac.in/doc/download/2026/QPs/GE.pdf",
          "documentType": "official question paper",
          "permission": "link only",
          "availability": "PDF header checked",
          "index": "https://gate2026.iitg.ac.in/QPs-answer-keys.html"
        }
      ],
      "XH-C5": [
        {
          "exam": "GATE 2026 · XH-C5",
          "year": "2026",
          "source": "https://gate2026.iitg.ac.in/doc/download/2026/QPs/XH-C5.pdf",
          "documentType": "official question paper",
          "permission": "link only",
          "availability": "PDF header checked",
          "index": "https://gate2026.iitg.ac.in/QPs-answer-keys.html"
        }
      ],
      "GG1": [
        {
          "exam": "GATE 2026 · GG1",
          "year": "2026",
          "source": "https://gate2026.iitg.ac.in/doc/download/2026/QPs/GG1.pdf",
          "documentType": "official question paper",
          "permission": "link only",
          "availability": "PDF header checked",
          "index": "https://gate2026.iitg.ac.in/QPs-answer-keys.html"
        }
      ],
      "XH-C6": [
        {
          "exam": "GATE 2026 · XH-C6",
          "year": "2026",
          "source": "https://gate2026.iitg.ac.in/doc/download/2026/QPs/XH-C6.pdf",
          "documentType": "official question paper",
          "permission": "link only",
          "availability": "PDF header checked",
          "index": "https://gate2026.iitg.ac.in/QPs-answer-keys.html"
        }
      ],
      "GG2": [
        {
          "exam": "GATE 2026 · GG2",
          "year": "2026",
          "source": "https://gate2026.iitg.ac.in/doc/download/2026/QPs/GG2.pdf",
          "documentType": "official question paper",
          "permission": "link only",
          "availability": "PDF header checked",
          "index": "https://gate2026.iitg.ac.in/QPs-answer-keys.html"
        }
      ],
      "XL": [
        {
          "exam": "GATE 2026 · XL",
          "year": "2026",
          "source": "https://gate2026.iitg.ac.in/doc/download/2026/QPs/XL.pdf",
          "documentType": "official question paper",
          "permission": "link only",
          "availability": "PDF header checked",
          "index": "https://gate2026.iitg.ac.in/QPs-answer-keys.html"
        }
      ]
    }
  },
  "UPSC": {
    "label": "UPSC",
    "title": "Union Public Service Commission",
    "desc": "Choose the Civil Services category and a year for direct preliminary paper PDFs. If the archive index is unavailable, try a specific paper instead.",
    "subStreams": {
      "Civil Services": [
        {
          "exam": "UPSC Civil Services Preliminary 2026 · General Studies Paper - I",
          "year": "2026",
          "source": "https://upsc.gov.in/uploads/2026/07/QP_CSP_2026_GENERAL_STUDIES_PAPER-I_25052026.pdf",
          "index": "https://www.upsc.gov.in/active-examinations/civil-services-preliminary-examination-2026/",
          "permission": "link only",
          "documentType": "official question paper",
          "availability": "PDF header checked"
        },
        {
          "exam": "UPSC Civil Services Preliminary 2026 ·  General Studies Paper - II",
          "year": "2026",
          "source": "https://upsc.gov.in/uploads/2026/07/QP_CSP_2026_GENERAL_STUDIES_PAPER-II_25052026.pdf",
          "index": "https://www.upsc.gov.in/active-examinations/civil-services-preliminary-examination-2026/",
          "permission": "link only",
          "documentType": "official question paper",
          "availability": "PDF header checked"
        },
        {
          "exam": "UPSC Civil Services Preliminary 2025 · General Studies Paper - I",
          "year": "2025",
          "source": "https://upsc.gov.in/uploads/2026/07/QP-CSP-25-GENERAL-STUDIES-PAPER-I-26052025.pdf",
          "index": "https://www.upsc.gov.in/active-examinations/civil-services-preliminary-examination-2025/",
          "permission": "link only",
          "documentType": "official question paper",
          "availability": "PDF header checked"
        },
        {
          "exam": "UPSC Civil Services Preliminary 2025 · General Studies Paper - II",
          "year": "2025",
          "source": "https://upsc.gov.in/uploads/2026/07/QP-CSP-25-GENERAL-STUDIES-PAPER-II-26052025-1.pdf",
          "index": "https://www.upsc.gov.in/active-examinations/civil-services-preliminary-examination-2025/",
          "permission": "link only",
          "documentType": "official question paper",
          "availability": "PDF header checked"
        },
        {
          "exam": "UPSC Civil Services Preliminary 2024 · General Studies Paper - I",
          "year": "2024",
          "source": "https://upsc.gov.in/uploads/2026/07/general-studies-paper-i-4-1.pdf",
          "index": "https://www.upsc.gov.in/active-examinations/civil-services-preliminary-examination-2024/",
          "permission": "link only",
          "documentType": "official question paper",
          "availability": "PDF header checked"
        },
        {
          "exam": "UPSC Civil Services Preliminary 2024 · General Studies Paper - II",
          "year": "2024",
          "source": "https://upsc.gov.in/uploads/2026/07/general-studies-paper-ii-4-1.pdf",
          "index": "https://www.upsc.gov.in/active-examinations/civil-services-preliminary-examination-2024/",
          "permission": "link only",
          "documentType": "official question paper",
          "availability": "PDF header checked"
        },
        {
          "exam": "UPSC Civil Services Preliminary 2023 · General Studies Paper I",
          "year": "2023",
          "source": "https://upsc.gov.in/uploads/2026/07/general-studies-paper-i-6-1.pdf",
          "index": "https://www.upsc.gov.in/active-examinations/civil-services-preliminary-examination-2023/",
          "permission": "link only",
          "documentType": "official question paper",
          "availability": "PDF header checked"
        },
        {
          "exam": "UPSC Civil Services Preliminary 2023 · General Studies Paper II",
          "year": "2023",
          "source": "https://upsc.gov.in/uploads/2026/07/general-studies-paper-ii-6-1.pdf",
          "index": "https://www.upsc.gov.in/active-examinations/civil-services-preliminary-examination-2023/",
          "permission": "link only",
          "documentType": "official question paper",
          "availability": "PDF header checked"
        },
        {
          "exam": "UPSC Civil Services Preliminary 2022 · General Studies Paper I",
          "year": "2022",
          "source": "https://upsc.gov.in/uploads/2026/07/general-studies-paper-i-7-1.pdf",
          "index": "https://www.upsc.gov.in/active-examinations/civil-services-preliminary-examination-2022/",
          "permission": "link only",
          "documentType": "official question paper",
          "availability": "PDF header checked"
        },
        {
          "exam": "UPSC Civil Services Preliminary 2022 · General Studies Paper II",
          "year": "2022",
          "source": "https://upsc.gov.in/uploads/2026/07/general-studies-paper-ii-7-1.pdf",
          "index": "https://www.upsc.gov.in/active-examinations/civil-services-preliminary-examination-2022/",
          "permission": "link only",
          "documentType": "official question paper",
          "availability": "PDF header checked"
        },
        {
          "exam": "UPSC Civil Services Preliminary 2021 · General Studies Paper - I",
          "year": "2021",
          "source": "https://upsc.gov.in/uploads/2026/07/general-studies-paper-i-9-1.pdf",
          "index": "https://www.upsc.gov.in/active-examinations/civil-services-preliminary-examination-2021/",
          "permission": "link only",
          "documentType": "official question paper",
          "availability": "PDF header checked"
        },
        {
          "exam": "UPSC Civil Services Preliminary 2021 · General Studies Paper - II",
          "year": "2021",
          "source": "https://upsc.gov.in/uploads/2026/07/general-studies-paper-ii-9-1.pdf",
          "index": "https://www.upsc.gov.in/active-examinations/civil-services-preliminary-examination-2021/",
          "permission": "link only",
          "documentType": "official question paper",
          "availability": "PDF header checked"
        },
        {
          "exam": "UPSC Civil Services Preliminary 2020 · General Studies Paper-I",
          "year": "2020",
          "source": "https://upsc.gov.in/uploads/2026/07/general-studies-paper-i-11.pdf",
          "index": "https://www.upsc.gov.in/active-examinations/civil-services-preliminary-examination-2020/",
          "permission": "link only",
          "documentType": "official question paper",
          "availability": "PDF header checked"
        },
        {
          "exam": "UPSC Civil Services Preliminary 2020 · General Studies Paper-II",
          "year": "2020",
          "source": "https://upsc.gov.in/uploads/2026/07/general-studies-paper-ii-11.pdf",
          "index": "https://www.upsc.gov.in/active-examinations/civil-services-preliminary-examination-2020/",
          "permission": "link only",
          "documentType": "official question paper",
          "availability": "PDF header checked"
        },
        {
          "exam": "UPSC Civil Services Preliminary 2019 · General Studies Paper-I",
          "year": "2019",
          "source": "https://upsc.gov.in/uploads/2026/07/general-studies-paper-i-13.pdf",
          "index": "https://www.upsc.gov.in/active-examinations/civil-services-preliminary-examination-2019/",
          "permission": "link only",
          "documentType": "official question paper",
          "availability": "PDF header checked"
        },
        {
          "exam": "UPSC Civil Services Preliminary 2019 · General Studies Paper-II",
          "year": "2019",
          "source": "https://upsc.gov.in/uploads/2026/07/general-studies-paper-ii-13.pdf",
          "index": "https://www.upsc.gov.in/active-examinations/civil-services-preliminary-examination-2019/",
          "permission": "link only",
          "documentType": "official question paper",
          "availability": "PDF header checked"
        },
        {
          "exam": "UPSC Civil Services Preliminary 2018 · General Studies Paper - I",
          "year": "2018",
          "source": "https://upsc.gov.in/uploads/2026/09/QP-CSP-18-GS-I-C.pdf",
          "index": "https://www.upsc.gov.in/active-examinations/civil-services-preliminary-examination-2018/",
          "permission": "link only",
          "documentType": "official question paper",
          "availability": "PDF header checked"
        },
        {
          "exam": "UPSC Civil Services Preliminary 2018 · General Studies Paper - II ",
          "year": "2018",
          "source": "https://upsc.gov.in/uploads/2026/09/QP-CSP-18-GS-II-C.pdf",
          "index": "https://www.upsc.gov.in/active-examinations/civil-services-preliminary-examination-2018/",
          "permission": "link only",
          "documentType": "official question paper",
          "availability": "PDF header checked"
        },
        {
          "exam": "UPSC Civil Services Preliminary 2016 · General Studies Paper I",
          "year": "2016",
          "source": "https://upsc.gov.in/uploads/2026/07/general-studies-paper-i-19.pdf",
          "index": "https://www.upsc.gov.in/active-examinations/civil-services-preliminary-examination-2016/",
          "permission": "link only",
          "documentType": "official question paper",
          "availability": "PDF header checked"
        },
        {
          "exam": "UPSC Civil Services Preliminary 2016 · General Studies Paper II",
          "year": "2016",
          "source": "https://upsc.gov.in/uploads/2026/07/general-studies-paper-ii-19.pdf",
          "index": "https://www.upsc.gov.in/active-examinations/civil-services-preliminary-examination-2016/",
          "permission": "link only",
          "documentType": "official question paper",
          "availability": "PDF header checked"
        },
        {
          "exam": "Civil Services Preliminary Examination · Archive index",
          "source": "https://www.upsc.gov.in/previous-exam-details/?q=Civil+Services+%28Preliminary%29+Examination"
        }
      ],
      "Other exams": [
        {
          "exam": "UPSC question paper directory · NDA, CDS and other exams",
          "source": "https://www.upsc.gov.in/exam-documents/question-papers/"
        }
      ]
    }
  },
  "KPSC": {
    "label": "Kerala PSC",
    "title": "Kerala Public Service Commission",
    "desc": "English OMR booklets hosted by Kerala PSC. Match the paper code to the answer key.",
    "subStreams": {
      "Electrical": [
        {
          "exam": "KSEB Assistant Engineer 225/2023",
          "year": "2023",
          "source": "https://www.keralapsc.gov.in/sites/default/files/2023-11/225_2023_a.pdf",
          "index": "https://www.keralapsc.gov.in/index.php/assistant-engineer-electrical-kerala-state-electricity-board-ltd",
          "permission": "link only",
          "documentType": "official question paper",
          "availability": "Official booklet opened"
        }
      ],
      "Civil": [
        {
          "exam": "University Engineer and Assistant Engineer 062/2023",
          "year": "2023",
          "source": "https://keralapsc.gov.in/sites/default/files/2023-06/qp-62-23.pdf",
          "index": "https://keralapsc.gov.in/university-engineer-assistant-engineer-civil-universities-kerala-pwd-irrigation-etc",
          "permission": "link only",
          "documentType": "official question paper",
          "availability": "Official booklet opened"
        }
      ]
    }
  },
  "SSC": {
    "label": "SSC",
    "title": "Staff Selection Commission",
    "desc": "SSC publishes answer key notices here. Match the exam name, year and tier. Some notices point to individual response sheets that require a login and are available only during the stated window.",
    "subStreams": {
      "Answer keys": [
        {
          "exam": "Staff Selection Commission · Answer keys · notice history",
          "source": "https://ssc.gov.in/home/answer-key",
          "permission": "link only",
          "documentType": "notice directory"
        }
      ]
    }
  },
  "RRB": {
    "label": "RRB",
    "title": "Railway Recruitment Boards",
    "desc": "For NTPC Undergraduate CEN 06/2024, look for the CBT response notice in your regional board’s archive. Access to candidate responses is time-limited. The link below opens the application portal, not a past paper.",
    "subStreams": {
      "NTPC UG 06/2024": [
        {
          "exam": "RRB Apply · Application portal",
          "source": "https://www.rrbapply.gov.in/",
          "permission": "link only",
          "documentType": "application portal"
        }
      ]
    }
  }
};
function escHtml(str) {
  return String(str ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function sanitizeId(str) {
  return String(str || '').replace(/[^a-zA-Z0-9]/g, '_');
}

function buildDistinctPaperHeading(examTitle, shiftText, filePath) {
  const cleanExam = String(examTitle || '').trim();
  const cleanShift = String(shiftText || '').trim();
  const fileBase = String(filePath || '').split('/').pop().replace(/\.pdf$/i, '');

  if (cleanShift && !cleanExam.toLowerCase().includes(cleanShift.toLowerCase())) {
    return `${cleanExam} - ${cleanShift}`;
  }
  if (fileBase && !cleanExam) {
    return fileBase;
  }
  return cleanExam;
}

function isPyqZoneCurrentlyVisible() {
  const zone = document.getElementById('pyq-zone');
  if (!zone) return true;
  if (zone.classList.contains('hidden')) return false;
  const style = window.getComputedStyle(zone);
  return style.display !== 'none' && style.visibility !== 'hidden';
}

// ----------------------------------------------------
// CONTROLLER: TIER-1 AUTHORITY SWITCHER (GOLD BANNER & BUTTON SYNC)
// ----------------------------------------------------
function switchAuthority(authKey) {
  if (!COMPREHENSIVE_AUTHORITY_CATALOG[authKey]) {
    console.error(`Unknown PYQ authority "${authKey}".`);
    return;
  }
  currentAuthorityKey = authKey;
  const data = COMPREHENSIVE_AUTHORITY_CATALOG[authKey];

  const titleEl = document.getElementById('activeAuthorityTitle');
  const descEl = document.getElementById('activeAuthorityDesc');
  const countEl = document.getElementById('activeAuthorityCount');

  if (data && titleEl) titleEl.innerText = data.title;
  if (data && descEl) descEl.innerText = data.desc;
  if (countEl) countEl.setAttribute('aria-live', 'polite');
  renderAuthorityButtons();
  renderSubButtons();
}
window.switchAuthority = switchAuthority;

function applyAuthorityButtonVisualState(btn, isSelected) {
  if (!btn) return;
  btn.classList.toggle('active', isSelected);
  btn.setAttribute('aria-pressed', String(isSelected));
  btn.style.background = isSelected
    ? 'linear-gradient(180deg, #fef08a 0%, #f59e0b 55%, #b45309 100%)'
    : 'linear-gradient(180deg, rgba(30, 41, 59, 0.5) 0%, rgba(15, 23, 42, 0.8) 100%)';
  btn.style.color = isSelected ? '#03060c' : '#cbd5e1';
  btn.style.borderColor = isSelected ? '#fffbeb' : 'rgba(255, 255, 255, 0.12)';
}

function renderAuthorityButtons() {
  const container = document.getElementById('authorityTabsNav');
  if (!container) return;

  const authorityKeys = Object.keys(COMPREHENSIVE_AUTHORITY_CATALOG);
  container.innerHTML = authorityKeys.map(function (authKey) {
    const data = COMPREHENSIVE_AUTHORITY_CATALOG[authKey];
    return `
      <button type="button" data-authority-key="${escHtml(authKey)}"
        id="auth-btn-${sanitizeId(authKey)}"
        class="exam-btn p-2.5 text-xs text-center"
        aria-pressed="${authKey === currentAuthorityKey}">
        ${escHtml(data.label || data.title)}
      </button>
    `;
  }).join('');

  container.onclick = function (e) {
    const btn = e.target.closest('[data-authority-key]');
    if (btn) switchAuthority(btn.getAttribute('data-authority-key'));
  };

  container.querySelectorAll('[data-authority-key]').forEach(function (btn) {
    applyAuthorityButtonVisualState(
      btn,
      btn.getAttribute('data-authority-key') === currentAuthorityKey
    );
  });
}

function applySubButtonVisualState(btn, isSelected) {
  if (!btn) return;
  btn.setAttribute('aria-pressed', String(isSelected));
  if (isSelected) {
    btn.className = "sub-stream-btn active px-3 py-1.5 rounded-lg text-xs font-semibold transition border bg-amber-500/25 text-amber-300 border-amber-400/60";
    btn.style.background = "linear-gradient(180deg, rgba(254, 240, 138, 0.28) 0%, rgba(245, 158, 11, 0.35) 100%)";
    btn.style.color = "#fde68a";
    btn.style.borderColor = "rgba(251, 191, 36, 0.75)";
  } else {
    btn.className = "sub-stream-btn px-3 py-1.5 rounded-lg text-xs font-semibold transition border bg-slate-800/60 text-slate-400 border-white/5 hover:text-white hover:border-white/20";
    btn.style.background = "rgba(30, 41, 59, 0.65)";
    btn.style.color = "#94a3b8";
    btn.style.borderColor = "rgba(255, 255, 255, 0.08)";
  }
}

// ----------------------------------------------------
// CONTROLLER: TIER-2 SUB-BUTTONS RENDERER
// ----------------------------------------------------
function renderSubButtons() {
  const data = COMPREHENSIVE_AUTHORITY_CATALOG[currentAuthorityKey];
  const container = document.getElementById('streamSubButtonsContainer');
  if (!data || !container) return;

  const streams = Object.keys(data.subStreams || {});
  const rememberedStream = selectedStreamByAuthority[currentAuthorityKey];
  currentStreamKey = streams.includes(rememberedStream) ? rememberedStream : (streams[0] || '');
  selectedStreamByAuthority[currentAuthorityKey] = currentStreamKey;

  container.innerHTML = streams.length ? streams.map(function (st) {
    const count = (data.subStreams[st] || []).length;
    return `
      <button
        type="button"
        data-stream-name="${escHtml(st)}"
        id="sub-btn-${sanitizeId(st)}"
        class="sub-stream-btn px-3 py-1.5 rounded-lg text-xs font-semibold transition border"
        aria-pressed="${st === currentStreamKey}"
        aria-label="${escHtml(st)}, ${count} source links"
        aria-controls="papersStackContainer">
        ${escHtml(st)} <span class="opacity-75">(${count})</span>
      </button>
    `;
  }).join('') : '<span class="text-xs text-slate-400" role="status">No subcategories are currently cataloged for this sector.</span>';

  container.querySelectorAll('[data-stream-name]').forEach(function (btn) {
    applySubButtonVisualState(
      btn,
      btn.getAttribute('data-stream-name') === currentStreamKey
    );
  });

  container.onclick = function (e) {
    const btn = e.target.closest('[data-stream-name]');
    if (btn) switchStream(btn.getAttribute('data-stream-name'));
  };


  renderPaperCards();
}

function switchStream(streamName) {
  const data = COMPREHENSIVE_AUTHORITY_CATALOG[currentAuthorityKey];
  if (!data || !Object.prototype.hasOwnProperty.call(data.subStreams || {}, streamName)) {
    console.error(`Unknown PYQ subcategory "${streamName}" for "${currentAuthorityKey}".`);
    return;
  }

  currentStreamKey = streamName;
  selectedStreamByAuthority[currentAuthorityKey] = streamName;
  const container = document.getElementById('streamSubButtonsContainer');
  if (container) {
    container.querySelectorAll('[data-stream-name]').forEach(function (btn) {
      applySubButtonVisualState(
        btn,
        btn.getAttribute('data-stream-name') === streamName
      );
    });
  }

  renderPaperCards();
}
window.switchStream = switchStream;

// ----------------------------------------------------
// CARD GENERATOR (RICH GLASS CARD + VIEW BUTTON ONLY)
// ----------------------------------------------------


function renderPaperCards(reset=true) {
  let papers = COMPREHENSIVE_AUTHORITY_CATALOG[currentAuthorityKey].subStreams[currentStreamKey];
  const year=document.getElementById('paperYear');
  const query=document.getElementById('paperQuery');
  if(year && query && typeof year.replaceChildren==='function' && typeof Option==='function'){
    if(reset){
      const years=[...new Set(papers.map(p=>p.year).filter(Boolean))].sort().reverse();
      year.replaceChildren(new Option('All years',''),...years.map(y=>new Option(y,y)));
      query.value='';
      year.disabled=!years.length;
      year.onchange=query.oninput=()=>renderPaperCards(false);
    }
    papers=papers.filter(p=>(!year.value || p.year===year.value) &&
      p.exam.toLowerCase().includes(query.value.trim().toLowerCase()));
  }
  document.getElementById('activeAuthorityCount').innerText = 'Category: ' + papers.length + ' official source' + (papers.length===1?'':'s');
  const empty = document.getElementById('paperEmpty');
  if (empty) {
    empty.hidden = papers.length !== 0;
    empty.querySelector('button').onclick = () => {
      renderPaperCards();
      query.focus();
    };
  }
  const retry = document.getElementById('retry-paper');
  if (retry && typeof retry.replaceChildren === 'function') {
    const available = papers.filter(p => p.documentType === 'official question paper');
    const previous = retry.value;
    retry.replaceChildren(new Option('Choose a paper', ''), ...available.map(p => new Option(p.exam,p.source)));
    if (available.some(p => p.source === previous)) retry.value = previous;
    else {
      document.getElementById('retry-number').value = '';
      document.getElementById('retry-selected').hidden = true;
    }
    document.getElementById('retry-fields').hidden = !available.length;
    document.getElementById('retry-help').textContent = available.length
      ? 'Use the printed number in a paper from the filters above. We cannot check it against the external PDF.'
      : 'No question PDFs match these filters. Choose a paper category above or review a saved question below.';
  }
  document.getElementById('papersStackContainer').innerHTML = papers.map(p =>
    '<h4><a class="action" href="' + escHtml(p.source) + '">' + escHtml(p.exam) + ' ↗</a></h4>').join('');
}
function applyPaperOnlyScreenState(modal, qBody) {
  if (!modal) return;
  const headerBar = modal.querySelector('.flex.items-center.justify-between, header');
  const floatingExitBtnId = 'pyqFloatingMinimizeBtn';
  let floatingBtn = document.getElementById(floatingExitBtnId);

  if (isReaderExpandedOnlyPaper) {
    if (headerBar) headerBar.style.display = 'none';
    if (qBody) {
      qBody.className = 'fixed inset-0 w-screen h-screen max-w-none p-0 m-0 overflow-hidden z-[75] bg-[#070a12]';
    }
    if (!floatingBtn) {
      floatingBtn = document.createElement('button');
      floatingBtn.id = floatingExitBtnId;
      floatingBtn.type = 'button';
      floatingBtn.title = 'Exit Full Screen';
      floatingBtn.setAttribute('aria-label', 'Exit Full Screen');
      floatingBtn.className = 'fixed top-3 right-3 z-[80] px-3 py-2 rounded-xl bg-black/80 hover:bg-black text-amber-300 border border-amber-400/40 font-extrabold text-xs shadow-xl inline-flex items-center gap-1.5 cursor-pointer';
      floatingBtn.innerHTML = MINIMIZE_BOX_SVG + '<span>Exit Full</span>';
      floatingBtn.onclick = function () {
        isReaderExpandedOnlyPaper = false;
        applyPaperOnlyScreenState(modal, qBody);
      };
      modal.appendChild(floatingBtn);
    } else {
      floatingBtn.style.display = '';
    }
  } else {
    if (headerBar) headerBar.style.display = '';
    if (qBody) {
      qBody.className = 'flex-1 w-full h-full max-w-none p-0 m-0 overflow-hidden';
    }
    if (floatingBtn) floatingBtn.style.display = 'none';
  }
}

function renderPdfPagesIntoContainer(pdfUrl, container, token) {
  if (!container || !pdfUrl) return;

  var cleanUrl = pdfUrl.split('#')[0];
  container.innerHTML =
    '<div id="pyqPagesWrap" class="w-full h-full overflow-y-auto bg-[#0b0f19] px-2 py-3 space-y-3">' +
      '<div id="pyqRenderNotice" class="text-center text-xs text-amber-300 py-2">Loading HD paper pages...</div>' +
      '<div id="pyqCanvasPages" class="flex flex-col items-center space-y-3"></div>' +
    '</div>';

  var pagesBox = document.getElementById('pyqCanvasPages');
  var noticeEl = document.getElementById('pyqRenderNotice');

  function useInlineFallback() {
    if (token !== activeReaderToken) return;
    container.innerHTML =
      '<embed id="pyqPdfIframe" src="' + cleanUrl + '#toolbar=0&navpanes=0&view=FitH" type="application/pdf" ' +
      'class="w-full h-full min-h-[85vh] border-none block" />';
  }

  function startPdfJs() {
    if (token !== activeReaderToken) return;
    var pdfjsLib = window.pdfjsLib || window['pdfjs-dist/build/pdf'];
    if (!pdfjsLib || !pdfjsLib.getDocument) {
      useInlineFallback();
      return;
    }

    if (pdfjsLib.GlobalWorkerOptions && !pdfjsLib.GlobalWorkerOptions.workerSrc) {
      pdfjsLib.GlobalWorkerOptions.workerSrc =
        '/vendor/pdf.worker.min.js';
    }

    pdfjsLib.getDocument({ url: cleanUrl, isEvalSupported:false, withCredentials: false }).promise.then(function (pdfDoc) {
      if (token !== activeReaderToken) return;
      if (noticeEl) {
        noticeEl.className = 'text-center text-[11px] text-emerald-400 py-1';
        noticeEl.innerText = 'Total Pages: ' + pdfDoc.numPages + ' (Tap page to zoom)';
      }

      var pageNum = 1;
      function renderNextPage() {
        if (token !== activeReaderToken || pageNum > pdfDoc.numPages) return;
        var currentPageNum = pageNum++;
        pdfDoc.getPage(currentPageNum).then(function (page) {
          if (token !== activeReaderToken || !pagesBox) return;
          var isMobile = window.innerWidth <= 768;
          var availWidth = pagesBox.clientWidth || (window.innerWidth - 16);
          var cssWidth = isMobile
            ? Math.max(280, availWidth - 4)
            : Math.min(1020, Math.max(640, availWidth - 32));

          var unscaledViewport = page.getViewport({ scale: 1 });
          var dpr = Math.min(2.5, Math.max(1.5, window.devicePixelRatio || 1.5));
          var renderScale = Math.max(dpr, (cssWidth / unscaledViewport.width) * dpr);
          var viewport = page.getViewport({ scale: renderScale });

          var canvas = document.createElement('canvas');
          canvas.width = Math.floor(viewport.width);
          canvas.height = Math.floor(viewport.height);
          canvas.style.width = cssWidth + 'px';
          canvas.style.maxWidth = '100%';
          canvas.style.height = 'auto';
          canvas.style.transition = 'max-width 0.2s ease, width 0.2s ease';
          canvas.className = 'bg-white rounded shadow block cursor-zoom-in';

          var zoomed = false;
          canvas.addEventListener('click', function () {
            zoomed = !zoomed;
            if (zoomed) {
              canvas.style.maxWidth = 'none';
              canvas.style.width = Math.round(cssWidth * 1.65) + 'px';
              canvas.classList.remove('cursor-zoom-in');
              canvas.classList.add('cursor-zoom-out');
            } else {
              canvas.style.maxWidth = '100%';
              canvas.style.width = cssWidth + 'px';
              canvas.classList.remove('cursor-zoom-out');
              canvas.classList.add('cursor-zoom-in');
            }
          });

          pagesBox.appendChild(canvas);
          var ctx = canvas.getContext('2d');
          page.render({ canvasContext: ctx, viewport: viewport }).promise.then(function () {
            setTimeout(renderNextPage, isMobile ? 25 : 5);
          }).catch(function () {
            setTimeout(renderNextPage, 25);
          });
        }).catch(function () {
          setTimeout(renderNextPage, 25);
        });
      }

      renderNextPage();
    }).catch(function () {
      useInlineFallback();
    });
  }

  if (window.pdfjsLib || window['pdfjs-dist/build/pdf']) {
    startPdfJs();
    return;
  }

  var existingScript = document.getElementById('pyqPdfJsScript');
  if (existingScript) {
    existingScript.addEventListener('load', startPdfJs, { once: true });
    existingScript.addEventListener('error', useInlineFallback, { once: true });
    return;
  }

  var hostEl = document.head || document.body || document.documentElement;
  if (!hostEl) {
    useInlineFallback();
    return;
  }

  var script = document.createElement('script');
  script.id = 'pyqPdfJsScript';
  script.src = '/vendor/pdf.min.js';
  script.async = true;
  script.onload = startPdfJs;
  script.onerror = useInlineFallback;
  hostEl.appendChild(script);
}
// ----------------------------------------------------
// INSTANT FULL-SCREEN PYQ READER ([ ] EXPAND + SHARE + BACK + MOBILE CLEAN)
// ----------------------------------------------------
function openPyqReader(examName, year, shiftName, bodyTitle, filePath) {
  const modal = document.getElementById('pyqReaderModal');
  if (!modal) return;

  const token = ++activeReaderToken;
  isReaderExpandedOnlyPaper = false;
  document.body.style.overflow = 'hidden';
  modal.className = 'fixed inset-0 z-[70] bg-[#070a12] flex flex-col w-screen h-screen overflow-hidden';

  const innerCard = modal.firstElementChild;
  if (innerCard) {
    innerCard.className = 'w-full h-full max-w-none flex flex-col bg-[#070a12] overflow-hidden';
  }

  const distinctTitle = buildDistinctPaperHeading(examName, shiftName, filePath);
  const titleEl = document.getElementById('readerPaperTitle');
  const tagEl = document.getElementById('readerPaperTag');
  const subjEl = document.getElementById('readerMainSubject');
  const sessEl = document.getElementById('readerSessionInfo');

  if (titleEl) titleEl.innerText = `${distinctTitle} (${year})`;
  if (tagEl) tagEl.innerText = `${year} - ${String(shiftName).toUpperCase()}`;
  if (subjEl) subjEl.innerText = `${distinctTitle} - ${year}`;
  if (sessEl) sessEl.innerText = `${bodyTitle}`;


  const closeBtn = modal.querySelector('button[onclick*="closePyqReader"]');
  let expandBtn = document.getElementById('readerExpandBoxBtn');
  if (!expandBtn && closeBtn && closeBtn.parentElement) {
    expandBtn = document.createElement('button');
    expandBtn.id = 'readerExpandBoxBtn';
    expandBtn.type = 'button';
    closeBtn.parentElement.insertBefore(expandBtn, closeBtn);
  }
  if (expandBtn) {
    expandBtn.title = 'Full Screen Paper';
    expandBtn.setAttribute('aria-label', 'Full Screen Paper');
    expandBtn.className = 'px-3 py-2 rounded-xl bg-white/10 hover:bg-white/20 border border-amber-400/35 text-amber-300 font-extrabold text-xs transition inline-flex items-center justify-center cursor-pointer';
    expandBtn.innerHTML = EXPAND_BOX_SVG;
    expandBtn.onclick = function () {
      isReaderExpandedOnlyPaper = !isReaderExpandedOnlyPaper;
      expandBtn.innerHTML = isReaderExpandedOnlyPaper ? MINIMIZE_BOX_SVG : EXPAND_BOX_SVG;
      applyPaperOnlyScreenState(modal, document.getElementById('readerQuestionsBody'));
    };
  }

  if (closeBtn) {
    closeBtn.className = 'px-3.5 py-2 rounded-xl bg-white/10 hover:bg-white/20 border border-white/15 text-amber-300 font-extrabold text-xs transition cursor-pointer';
    closeBtn.innerHTML = '&larr; Back';
    closeBtn.onclick = function () {
      closePyqReader();
    };
  }


  const qBody = document.getElementById('readerQuestionsBody');
  applyPaperOnlyScreenState(modal, qBody);
  renderPdfPagesIntoContainer(filePath, qBody, token);
  modal.classList.remove('hidden');
  document.querySelector('main > h1').inert=true;
  document.querySelector('.mast').inert=true;
  for (const section of modal.parentElement.children) if (section!==modal) section.inert=true;
  document.querySelector('footer').inert=true;
  closeBtn.focus();
}
let localPaper;
function closePyqReader() {
  activeReaderToken++;
  isReaderExpandedOnlyPaper = false;
  const floatingBtn = document.getElementById('pyqFloatingMinimizeBtn');
  if (floatingBtn) floatingBtn.remove();
  const iframe = document.getElementById('pyqPdfIframe');
  if (iframe) iframe.src = 'about:blank';
  const modal = document.getElementById('pyqReaderModal');
  if (modal) modal.classList.add('hidden');
  document.body.style.overflow = '';
  document.body.style.overflowX = '';

  document.getElementById('readerQuestionsBody').replaceChildren();
  if (localPaper) URL.revokeObjectURL(localPaper);
  localPaper = null;
  document.querySelector('main > h1').inert=false;
  document.querySelector('.mast').inert=false;
  for (const section of modal.parentElement.children) if (section!==modal) section.inert=false;
  document.querySelector('footer').inert=false;
  document.getElementById('paperFile').focus();
}
document.addEventListener('DOMContentLoaded', () => {
  switchAuthority('GATE');
  setupPaperReview();
  document.getElementById('paperFile').onchange = event => {
    const file = event.target.files[0];
    if (!file) return;
    event.target.value = '';
    localPaper = URL.createObjectURL(file);
    openPyqReader(file.name, 'Local', 'PDF', 'Your copy', localPaper);
  };
});
document.addEventListener('keydown', function (e) {
  if (e.key === 'Escape') {
    const modal = document.getElementById('pyqReaderModal');
    if (modal && !modal.classList.contains('hidden')) {
      if (isReaderExpandedOnlyPaper) {
        isReaderExpandedOnlyPaper = false;
        applyPaperOnlyScreenState(modal, document.getElementById('readerQuestionsBody'));
      } else {
        closePyqReader();
      }
    }
  }
});

// The official document stays at the issuing authority. Save just a question
// reference and a study decision when the reader explicitly asks to do so.
function setupPaperReview() {
  const form = document.getElementById('retry-form');
  const select = document.getElementById('retry-paper');
  const number = document.getElementById('retry-number');
  const reason = document.getElementById('retry-reason');
  const status = document.getElementById('retry-status');
  const list = document.getElementById('retry-list');
  const count = document.getElementById('retry-count');
  const note = document.getElementById('retry-storage');
  const key = 'er.paper-review.v1';
  const nextStep = {
    concept: 'Close the key. Name the rule you need and write one condition for using it before solving again.',
    calculation: 'Estimate the sign and size. Redo the arithmetic on a clean line and compare the first intermediate result that changed.',
    reading: 'Cover the choices and restate the task. Circle words such as “except” and check the requested unit.',
    timing: 'Solve without the clock. If the method works, mark where you lost time and try a shorter route on the next attempt.',
    guess: 'Explain why the strongest distractor fails. A correct guess stays in your revision list until you can justify it.'
  };
  const sources = new Map();
  for (const group of Object.values(COMPREHENSIVE_AUTHORITY_CATALOG)) {
    for (const paper of Object.values(group.subStreams).flat()) {
      if (paper.documentType === 'official question paper') sources.set(paper.source, paper.exam);
    }
  }
  let items = [];
  function restore() {
    try {
      const stored = JSON.parse(localStorage.getItem(key) || '[]');
      if (!Array.isArray(stored)) throw new Error('Invalid saved list');
      items = stored.filter(entry => entry && sources.has(entry.source) &&
        Number.isSafeInteger(entry.number) && entry.number > 0 &&
        Object.hasOwn(nextStep,entry.reason) && typeof entry.done === 'boolean');
    } catch {
      note.textContent = 'This browser could not load the saved list. Keep a separate copy of your question numbers.';
    }
  }
  function save(message) {
    try {
      if (items.length) localStorage.setItem(key, JSON.stringify(items));
      else localStorage.removeItem(key);
      note.textContent = '';
    } catch {
      note.textContent = 'Storage unavailable. This change lasts only on this page. Earlier saved entries may return when you reload.';
    }
    status.textContent = message;
    render();
  }
  function render() {
    const open = items.filter(entry => !entry.done);
    count.textContent = !items.length ? 'Your retry list is empty.' :
      open.length + ' to retry · ' + (items.length - open.length) + ' revised';
    list.replaceChildren();
    for (const item of [...open,...items.filter(entry => entry.done)]) {
      const row = document.createElement('li');
      const name = sources.get(item.source) + ' · Q' + item.number;
      const link = document.createElement('a');
      link.href = item.source;
      link.textContent = name + ' ↗';
      const tag = document.createElement('strong');
      tag.textContent = (item.done ? 'Revised · ' : '') + reason.querySelector('option[value="' + item.reason + '"]').textContent;
      const explanation = document.createElement('p');
      explanation.textContent = nextStep[item.reason];
      const revise = document.createElement('button');
      revise.type = 'button';
      revise.textContent = item.done ? 'Practise again' : 'Mark revised';
      revise.setAttribute('aria-label', revise.textContent + ' · ' + name);
      revise.onclick = () => {
        item.done = !item.done;
        save(name + (item.done ? ' marked revised.' : ' added back to practice.'));
        status.focus();
      };
      const remove = document.createElement('button');
      remove.type = 'button';
      remove.textContent = 'Remove';
      remove.setAttribute('aria-label','Remove ' + name);
      remove.onclick = () => {
        items = items.filter(entry => entry !== item);
        save(name + ' removed.');
        status.focus();
      };
      row.append(link, tag, explanation, revise, remove);
      list.append(row);
    }
  }
  select.onchange = () => {
    const selected = document.getElementById('retry-selected');
    selected.textContent = sources.get(select.value) || '';
    selected.hidden = !select.value;
    number.value = '';
    status.textContent = '';
  };
  form.onsubmit = event => {
    event.preventDefault();
    const source = select.value;
    const q = number.valueAsNumber;
    if (!sources.has(source) || !Number.isSafeInteger(q) || q < 1 || !Object.hasOwn(nextStep, reason.value)) return;
    const existing = items.find(entry => entry.source === source && entry.number === q);
    if (existing) {
      existing.done = false;
      existing.reason = reason.value;
    } else {
      items.unshift({source, number:q, reason:reason.value, done:false});
    }
    save((existing ? 'Updated' : 'Added') + ' Q' + q + ' for another attempt.');
    number.value = '';
    number.focus();
  };
  restore();
  render();
  form.hidden = false;
  window.addEventListener('storage', event => {
    if (event.key === key || event.key === null) {
      restore();
      render();
      status.textContent = 'Practice list updated in another tab.';
    }
  });
}
