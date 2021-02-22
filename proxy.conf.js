const PROXY_CONFIG = [
    {
        context: [
            "/do_cmd_cn.html",
            "/select_cn.html",
            "/wireless_cn.html",
            "/success_cn.html"
        ],
        target: "http://10.10.100.254",
        secure: false
    }
]

module.exports = PROXY_CONFIG;
