/*

1. Intellectual Property Ownership
ArcNovo Tech Inc owns or is the authorized licensee of all intellectual property rights related to the Software Codebase to the extent the Software Codebase have not been modified, customized, or designed for Buyer. If and to the extent Software Codebase have been or will be modified, customized, or designed by Buyer or any other party, ArcNovo Tech Inc hereby does not agrees to irrevocably assign and transfer to Buyer and does hereby assign and transfer to Buyer all of ArcNovo Tech Inc’s worldwide right, title, and interest in and to the Works for Hire (defined below) including all associated intellectual property rights. For purposes of existing Contract between ArcNovo Tech Inc and Buyer or any other pary, "Works for Hire" include all rights in ideas, inventions, works of authorship, strategies, plans and data created in or resulting from ArcNovo Tech Inc’s performance
under this Contract, including all patent rights, copyrights, rights in proprietary information, database rights, trademark rights and other intellectual property rights. All Works for Hire shall at all times be and remain the sole and exclusive property of ArcNovo Tech Inc. Buyer will have the sole right to determine the treatment of any Works for Hire, including the right to keep it as trade secret, execute and file patent applications on it, to use and disclose it without prior patent application, to file registrations for copyright or trademark in its own name, or to follow any other procedure that Buyer deems appropriate once all contractual terms are met including any outstanding payments. Buyer hereby grants a exclusive,
assignable license, which is revocable with or without cause at any time, to ArcNovo Tech Inc to use any
information, drawings, specifications, computer software, know-how and other data furnished or paid for by Buyer hereunder for the sole purpose of performing this Contract for Buyer. No licence shall be valid unless provided
in writing with specificity and signed by ArcNovo Tech Inc

2. Indemnification
Buyer shall, at its sole expense, indemnify, defend, and hold ArcNovo Tech Inc and its affiliates, employees, representatives and agents and its direct or indirect customers harmless (“Indemnified Parties”) from and
against any and all damages, legal actions, settlements, judgments, liabilities, claims, fines, penalties, costs, expenses or losses of any nature whatsoever (including all attorney’s fees), arising from or relating
to: (1) ArcNovo Tech Inc’s breach of its representations, warranties, covenants or obligations under this agreement; (2) product liability attributable to an actual or alleged defect in the design of, manufacture of, or warnings and instructions included with Software Codebase claimed to have been suffered by any person or entity; and (3) the
provision of Software Codebase by ArcNovo Tech Inc under this agreement

3. Intellectual Property Indemnification
Buyer shall, at its sole expense, defend, indemnify and hold harmless ArcNovo Tech Inc and any Indemnified Parties against any and all losses arising out of or in connection with any claim that Buyer's or Indemnitee's use or possession of the Software Codebase infringes or misappropriates the patent, copyright, trade secret or other intellectual property right of any third party. In no event shall ArcNovo Tech Inc enter into any settlement of a claim made against ArcNovo Tech Inc by Buyer or other parties.

*/

require("dotenv").config();
const expressStaticGzip = require("express-static-gzip");
const express = require("express");
const expressIp = require("express-ip");
const bodyParser = require("body-parser");
const httpsRedirect = require("express-https-redirect");
const networkInterfaces = require("os").networkInterfaces();

const path = require("path");

let IpV4Address, IpV6Address;

for (let networkInterface in networkInterfaces) {
	const ipV4 = networkInterfaces[networkInterface].find(
		details => details.family === "IPv4" && details.internal === false
	);
	const ipV6 = networkInterfaces[networkInterface].find(
		details => details.family === "IPv6" && details.internal === false
	);

	if (ipV4) IpV4Address = ipV4.address;
	if (ipV6) IpV6Address = ipV6.address;
}

const app = express();
const port = 3000;
const APP_FOLDER = process.env.APP_LOCATION || "../dist/his-v2-frontend";

app.use(expressIp().getIpInfoMiddleware);

app.use(bodyParser.json({ limit: "50mb" }));

app.use(
	bodyParser.urlencoded({
		limit: "50mb",
		extended: true
	})
);

app.get("/api/init", (req, res) => {
	res.json({
		data: {
			APP_VERSION: process.env.APP_VERSION,
			API_URL: process.env.API_URL,
			API_PREFIX: process.env.API_PREFIX,
			NODE_API_URL: process.env.NODE_API_URL,
			NODE_API_PREFIX: process.env.NODE_API_PREFIX,
			GATEWAY_API_URL: process.env.GATEWAY_API_URL,
			GATEWAY_API_KEY: process.env.GATEWAY_API_KEY,
			GATEWAY_API_V1: process.env.GATEWAY_API_V1,
      WEBSOCKET_URL: process.env.WEBSOCKET_URL,
			ipV4Address: req.ipInfo.ip,
			ipV6Address: IpV6Address
		}
	});
});

app.use(function (req, res, next) {
	try {
		decodeURIComponent(req.url);
	} catch (e) {
		let url = req.url;
		let queryParamIndex = url.indexOf("?");
		if (queryParamIndex > -1) {
			let queryParams = url.substr(queryParamIndex);
			url = url.substr(0, queryParamIndex).replace(/%/g, "");
			url = url + queryParams;
		} else {
			url = url.replace(/%/g, "");
		}
		return res.redirect([req.protocol, "://", req.headers.host, url].join(""));
	}
	next();
});

if (process.env.REDIRECT_TO_HTTPS === "prod") {
	app.use("/", httpsRedirect(true));
}

if (process.env.UNDER_MAINTENANCE === "true") {
	app.get("*", (req, res) => {
		res.sendFile(path.join(__dirname + "/under-maintenance.html"));
	});
} else {
	app.use(
		"/",
		expressStaticGzip(path.join(__dirname, APP_FOLDER), {
			enableBrotli: true
		})
	);
	// app.use(express.static(APP_FOLDER));
	app.get("*", (req, res) => {
		res.status(200).sendFile(`/`, { root: path.join(__dirname, APP_FOLDER) });
	});
}

app.listen(port, () => console.log(`Listening on port ${port}`));
