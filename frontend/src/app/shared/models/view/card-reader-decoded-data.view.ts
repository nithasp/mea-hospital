import { convertBuddhistDateStringToGregorian } from "@shared/functions/date.functions";

import { IDecodedInfo } from "../interfaces/base/ICardReader";

import { AddressViewModel } from "./address.view";
import { PatientViewModel } from "./patient.view";
import { Person } from "./person.view";

export class CardReaderDecodedDataViewModel extends Person {
	base64: string;
	patientIdUlid: string;
	title: string | null;
	title_th: string | null;
	gender: string | null;
	citizenCardNo: string | null;
	issuePlace: string | null;
	issueDate: string | null;
	expiryDate: string | null;
	issueNumber: string | null;

	static mapFromDecodedInfo(decodedData: IDecodedInfo): CardReaderDecodedDataViewModel {
		const viewData = new CardReaderDecodedDataViewModel();
		viewData.base64 = decodedData.Profile_Image;
		viewData.citizenCardNo = decodedData.NID_Number;
		if (decodedData.English) {
			viewData.title = decodedData.English.Title;
			viewData.firstName = decodedData.English.FirstName;
			viewData.middleName = decodedData.English.MiddleName;
			viewData.lastName = decodedData.English.LastName;
		}
		if (decodedData.Thai) {
			viewData.title_th = decodedData.Thai.Title;
			viewData.firstName_th = decodedData.Thai.FirstName;
			viewData.middleName_th = decodedData.Thai.MiddleName;
			viewData.lastName_th = decodedData.Thai.LastName;
		}
		viewData.addresses = decodedData.Address
			? [AddressViewModel.convertCardReaderAddressToView(decodedData.Address)]
			: [];
		viewData.gender = decodedData.Gender;
		viewData.dateOfBirth = decodedData.BirthDate && convertBuddhistDateStringToGregorian(decodedData.BirthDate);
		viewData.issuePlace = decodedData.IssuePlace;
		viewData.issueDate = decodedData.IssueDate;
		viewData.expiryDate = decodedData.ExpiryDate;
		viewData.issueNumber = decodedData.IssueNumber;

		return viewData;
	}

	static mapFromPatientViewModel(viewData: PatientViewModel): CardReaderDecodedDataViewModel {
		const cardViewData = new CardReaderDecodedDataViewModel();
		cardViewData.patientIdUlid = viewData?.idUlid;
		cardViewData.avatarSrc = viewData?.avatarSrc;
		cardViewData.citizenCardNo = viewData?.citizenId;
		cardViewData.title = viewData?.title;
		cardViewData.firstName = viewData?.firstName;
		cardViewData.firstName_th = viewData?.firstName_th;
		cardViewData.middleName = viewData?.middleName;
		cardViewData.middleName_th = viewData?.middleName_th;
		cardViewData.lastName = viewData?.lastName;
		cardViewData.lastName_th = viewData?.lastName_th;
		cardViewData.gender = viewData?.gender;
		cardViewData.dateOfBirth = viewData?.dob;
		return cardViewData;
	}
}
