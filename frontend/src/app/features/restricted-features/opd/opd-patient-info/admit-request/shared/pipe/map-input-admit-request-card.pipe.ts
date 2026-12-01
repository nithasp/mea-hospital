import { Pipe, PipeTransform } from "@angular/core";
import { IAdmitRequestCardInput } from "../models/interfaces";
import { IOpdDoctorAdmitRequestView } from "@shared/models/view/opd-doctor-admit-request.view";
import { IOpdDoctorAdmitRequestForm } from "@shared/models/forms/opd-doctor-admit-request.form";
import { FormGroup } from "@angular/forms";
import { formatTime } from "@shared/functions";

@Pipe({
	name: "mapInputAdmitRequestCard",
	standalone: true
})
export class MapInputAdmitRequestCardPipe implements PipeTransform {
	transform(
		value: IOpdDoctorAdmitRequestView | FormGroup<IOpdDoctorAdmitRequestForm>["value"]
	): IAdmitRequestCardInput {
		const res: IAdmitRequestCardInput = {
			id: undefined,
			priorityStatus: "",
			requestStatus: "",
			departmentName: "",
			nurseStationName: "",
			doctorName: "",
			wards: [],
			roomTypes: [],
			date: new Date(),
			time: new Date(),
			diagnosisList: [],
			diagnosisListRegional: [],
			note: "",
			updateDate: "",
			updateByName: undefined
		};

		if ((value as IOpdDoctorAdmitRequestView).createdBy) {
			const actualValue = value as IOpdDoctorAdmitRequestView;
			const time = new Date();
			const requestedTime = actualValue.startTime?.split(":")!;
			time.setHours(Number(requestedTime[0]));
			time.setMinutes(Number(requestedTime[1]));

			res.id = actualValue.id!;
			res.priorityStatus = actualValue.severityStatus?.name!;
			res.requestStatus = actualValue.admitStatus?.name!;
			res.departmentName = actualValue.departmentName!;
			res.nurseStationName = actualValue.stationName!;
			res.doctorName = actualValue.doctorName!;
			res.wards =
				actualValue.wardInfos?.map(element => {
					return {
						id: element.id!,
						value: element.ward?.wardName
					};
				}) ?? [];
			res.roomTypes =
				actualValue.roomTypes?.map(element => {
					return {
						id: element.id!,
						value: element?.room_type
					};
				}) ?? [];
			res.date = new Date(actualValue.startDate!);
			res.time = time;
			res.diagnosisList =
				actualValue.admitDiagnosis?.map(element => {
					const disease: string = `${element.masMedicalCodeParentCodeName ?? ""} : ${
						element?.masMedicalCodeChildCodeId ?? ""
					} - ${element?.masMedicalCodeChildEnglishName ?? element?.masMedicalCodeChildRegionalName ?? ""}`;

					return {
						id: disease,
						value: disease
					};
				}) ?? [];

			res.diagnosisListRegional =
				actualValue.admitDiagnosis?.map(element => {
					const disease: string = `${element.masMedicalCodeParentCodeName ?? ""} : ${
						element?.masMedicalCodeChildCodeId ?? ""
					} - ${element?.masMedicalCodeChildRegionalName ?? element?.masMedicalCodeChildEnglishName ?? ""}`;

					return {
						id: disease,
						value: disease
					};
				}) ?? [];
			res.note = actualValue.note!;
			res.updateDate = actualValue.updatedAt ?? "";
			res.updateByName = actualValue.updatedByName ?? "-";
		} else {
			const actualValue = value as FormGroup<IOpdDoctorAdmitRequestForm>["value"];
			const time = new Date();
			const requestedTime = formatTime(actualValue.admitTime!).split(":")!;
			time.setHours(Number(requestedTime[0]));
			time.setMinutes(Number(requestedTime[1]));

			res.priorityStatus = actualValue.priorityTypeName!;
			res.requestStatus = "Pending";
			res.departmentName = actualValue.departmentName!;
			res.nurseStationName = actualValue.nurseStationName!;
			res.doctorName = actualValue.doctorName!;
			res.wards =
				actualValue.wardNames?.map(element => {
					return {
						id: element,
						value: element
					};
				}) ?? [];
			res.roomTypes =
				actualValue.roomTypeNames?.map(element => {
					return {
						id: element,
						value: element
					};
				}) ?? [];
			res.date = new Date(actualValue.admitDate!);
			res.time = time;
			res.diagnosisList =
				actualValue.principalDiagnosisNames?.map(element => {
					return {
						id: element,
						value: element
					};
				}) ?? [];

			res.diagnosisListRegional =
				actualValue.principalDiagnosisRegionalNames?.map(element => {
					return {
						id: element,
						value: element
					};
				}) ?? [];
			res.note = actualValue.admissionNote!;
		}

		return res;
	}
}
