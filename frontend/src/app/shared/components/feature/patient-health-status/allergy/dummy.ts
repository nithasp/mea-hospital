export const allergyDummyData = {
	/*	drugs: [
		{
			tabletName: "A 350mg",
			duration: "2 years 6 months",
			status: "Sever",
			symptoms:
				"Lorem epsune alskda askldasd adaskldjaljfidsf fdnidsufi fsdionfodafsak fosaifsd afonsdafo sdakfsdf dsfo",
			note: "Lorem epsune alskda askldasd adaskldjaljfidsf fdnidsufi fsdionfodafsak fosaifsd afonsdafo sdakfsdf dsfo"
		},
		{
			tabletName: "B 350mg",
			duration: "1 years 5 months",
			status: "Normal",
			symptoms:
				"Lorem epsune alskda askldasd adaskldjaljfidsf fdnidsufi fsdionfodafsak fosaifsd afonsdafo sdakfsdf dsfo",
			note: "Lorem epsune alskda askldasd adaskldjaljfidsf fdnidsufi fsdionfodafsak fosaifsd afonsdafo sdakfsdf dsfo"
		},
		{
			tabletName: "C 350mg",
			duration: "1 years 1 months",
			status: "Sever",
			symptoms:
				"Lorem epsune alskda askldasd adaskldjaljfidsf fdnidsufi fsdionfodafsak fosaifsd afonsdafo sdakfsdf dsfo",
			note: "Lorem epsune alskda askldasd adaskldjaljfidsf fdnidsufi fsdionfodafsak fosaifsd afonsdafo sdakfsdf dsfo"
		},
		{
			tabletName: "D 350mg",
			duration: "3 years 6 months",
			status: "Medium",
			symptoms:
				"Lorem epsune alskda askldasd adaskldjaljfidsf fdnidsufi fsdionfodafsak fosaifsd afonsdafo sdakfsdf dsfo",
			note: "Lorem epsune alskda askldasd adaskldjaljfidsf fdnidsufi fsdionfodafsak fosaifsd afonsdafo sdakfsdf dsfo"
		}
	],
	food: [
		{
			title: "Company A",
			description:
				"Lorem epsune alskda askldasd adaskldjaljfidsf fdnidsufi fsdionfodafsak fosaifsd afonsdafo sdakfsdf dsfo"
		},
		{
			title: "Company B",
			description:
				"Lorem epsune alskda askldasd adaskldjaljfidsf fdnidsufi fsdionfodafsak fosaifsd afonsdafo sdakfsdf dsfo"
		},
		{
			title: "Company C",
			description:
				"Lorem epsune alskda askldasd adaskldjaljfidsf fdnidsufi fsdionfodafsak fosaifsd afonsdafo sdakfsdf dsfo"
		}
	],
	substance: [
		{
			title: "Company Sub A",
			description:
				"Lorem epsune alskda askldasd adaskldjaljfidsf fdnidsufi fsdionfodafsak fosaifsd afonsdafo sdakfsdf dsfo"
		},
		{
			title: "Company Sub B",
			description:
				"Lorem epsune alskda askldasd adaskldjaljfidsf fdnidsufi fsdionfodafsak fosaifsd afonsdafo sdakfsdf dsfo"
		},
		{
			title: "Company Sub C",
			description:
				"Lorem epsune alskda askldasd adaskldjaljfidsf fdnidsufi fsdionfodafsak fosaifsd afonsdafo sdakfsdf dsfo"
		}
	]*/
};
export const pregnancyDummyData = {
	pregnancyDetails: {
		symptoms: [
			{ idInt: 1, label: "Breastfeeding", thaiLabel: "Breastfeeding", type: "" },
			{ idInt: 2, label: "Pregnant", thaiLabel: "Pregnant", type: "" }
		],
		youngestChildAge: "6 years",
		gestationalAge: "2 weeks"
	}
};

export const chronicDisease = {
	items: [
		{
			code: "E120",
			diseaseName: "d1",
			name: "Malnutrition-related diabetes",
			duration: "2 years 6 months",
			codeType: { idInt: 1, label: "ICD10", type: "", thaiLabel: "ICD10" },
			note: "Sample Note",
			month: "November",
			year: "2022"
		},
		{
			code: "E121",
			diseaseName: "d2",
			name: "Malnutrition-related fever",
			duration: "1 year",
			codeType: { idInt: 1, label: "ICD10", type: "", thaiLabel: "ICD10" },
			note: "Sample Note 1",
			month: "November",
			year: "2022"
		}
	]
};

export const familyHistory = {};
export const surgeryHistory = {
	items: [
		{
			procedure: "Carotid Endarterectomy",
			month: "November",
			year: "2022"
		},
		{
			procedure: "Appendectomy",
			month: "November",
			year: "2022"
		}
	]
};
export const vaccinationHistory = {
	items: [
		{
			idUlid: "1",
			vaccineName: "string",
			lotBatch: "string",
			dose: 4,
			route: "stri",
			age: 22,
			dateOfVaccination: "string",
			source: "string",
			vaccinationBy: "string",
			note: "string",
			recordVersion: 2
		}
	]
};
export const additionHistory = {
	items: [
		{
			idUlid: "sdfsdf",
			addictionType: "Alcohol",
			addictionName: "Beer",
			frequency: "twice a day",
			duration: "3",
			note: "test",
			recordVersion: 3
		}
	]
};
