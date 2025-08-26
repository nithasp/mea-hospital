import { Observable } from "rxjs";
import { map } from "rxjs/operators";

import { Injectable } from "@angular/core";
import { IDataV2 } from "@shared/models/interfaces/base/IBaseV2";
import { ICommonFiltersV2 } from "@shared/models/interfaces/base/IFiltersV2";
import { IReportAdtAdmitStatisticsReport } from "@shared/models/payload/report-adt-admit-statistics-report.payload";
import { ReportAdtANReportPayload } from "@shared/models/payload/report-adt-an-report.payload";
import { ReportAdtBedOccupancyReportPayload } from "@shared/models/payload/report-adt-bed-occupancy-report.payload";
import { ReportAdtReportPayload } from "@shared/models/payload/report-adt-report.payload";
import {
	ReportAppointmentPreOrderPayload,
	ReportAppointmentReportPayload,
	ReportAppointmentStatisticReportPayload
} from "@shared/models/payload/report-appointment-report.payload";
import { ReportOpdAndIpdAppointmentDetailPayload } from "@shared/models/payload/report-opd-and-ipd-appointment-detail-report.payload";
import { ReportOpdAndIpdDoctorItemTypePayload } from "@shared/models/payload/report-opd-and-ipd-doctor-Item-type-report.payload";
import { ReportOpdAndIpdIcdDetailReportPayload } from "@shared/models/payload/report-opd-and-ipd-icd-detail-report.payload";
import { ReportOpdAndIpdIcdSummaryReportPayload } from "@shared/models/payload/report-opd-and-ipd-icd-summary-report.payload";
import { ReportOpdAndIpdIcdVnReportPayload } from "@shared/models/payload/report-opd-and-ipd-icd-vn-report.payload";
import { ReportOpdAndIpdORRequestPayload } from "@shared/models/payload/report-opd-and-ipd-or-request-report.payload";
import { ReportOpdAndIpdOrderDetailReportPayload } from "@shared/models/payload/report-opd-and-ipd-order-detail-report.payload";
import { ReportOpdAndIpdOrderSummaryReportPayload } from "@shared/models/payload/report-opd-and-ipd-order-summary-report.payload";
import { ReportOpdAndIpdPatientManagementPayload } from "@shared/models/payload/report-opd-and-ipd-patient-management-report.payload";
import { IReportOpdAndIpdVisitStatistiesReport } from "@shared/models/payload/report-opd-and-ipd-visit-statistics-report.payload";
import { ReportOpdAndIpdVnDetailPayload } from "@shared/models/payload/report-opd-and-ipd-vn-detail-report.payload";
import { ReportRegistrationAllRegisteredPatientReportPayload } from "@shared/models/payload/report-registration-all-registered-patient-report.payload";
import { ReportRegistrationMedicalReportPayload } from "@shared/models/payload/report-registration-medical-report.payload";
import {
	IReportDownloadedReportView,
	ReportDownloadedReportViewModel
} from "@shared/models/view/report-downloaded-report.view";

import { ReportHttpService } from "../http/report-http.service";

@Injectable()
export class ReportWrapperService {
	constructor(private reportHttpService: ReportHttpService) {}

	getDownloadedReports(userUuid: string, filters: ICommonFiltersV2): Observable<IDataV2<IReportDownloadedReportView>> {
		return this.reportHttpService.getDownloadedReports(userUuid, filters).pipe(
			map(response => {
				if (response?.content) {
					let formattedContent = response.content.map(item => ReportDownloadedReportViewModel.mapFromHttpModel(item));
					return { ...response, content: formattedContent };
				} else return response as any;
			})
		);
	}

	generateRegistrationAllRegisteredPatientReport(payload: ReportRegistrationAllRegisteredPatientReportPayload) {
		return this.reportHttpService.generateRegistrationAllRegisteredPatientReport(payload);
	}

	generateRegistrationMedicalRecordReport(payload: ReportRegistrationMedicalReportPayload) {
		return this.reportHttpService.generateRegistrationMedicalRecordReport(payload);
	}

	generateAppointmentReport(payload: ReportAppointmentReportPayload) {
		return this.reportHttpService.generateAppointmentReport(payload);
	}

	generateIcdVnReport(payload: ReportOpdAndIpdIcdVnReportPayload) {
		return this.reportHttpService.generateIcdVnReport(payload);
	}

	generateIcdDetailReport(payload: ReportOpdAndIpdIcdDetailReportPayload) {
		return this.reportHttpService.generateIcdDetailReport(payload);
	}

	generateIcdSummaryReport(payload: ReportOpdAndIpdIcdSummaryReportPayload) {
		return this.reportHttpService.generateIcdSummaryReport(payload);
	}

	generateOrderItemDetailsReport(payload: ReportOpdAndIpdOrderDetailReportPayload) {
		return this.reportHttpService.generateOrderItemDetailsReport(payload);
	}

	generateOrderItemSummaryReport(payload: ReportOpdAndIpdOrderSummaryReportPayload) {
		return this.reportHttpService.generateOrderItemSummaryReport(payload);
	}

	generateBedOccupancyReport(payload: ReportAdtBedOccupancyReportPayload) {
		return this.reportHttpService.generateBedOccupancyReport(payload);
	}

	generateANReport(payload: ReportAdtANReportPayload) {
		return this.reportHttpService.generateANReport(payload);
	}

	generateAdmitStatisticsReport(payload: IReportAdtAdmitStatisticsReport) {
		return this.reportHttpService.generateAdmitStatisticsReport(payload);
	}

	generateVisitStatisReport(payload: IReportOpdAndIpdVisitStatistiesReport) {
		return this.reportHttpService.generateVisitStatisReport(payload);
	}

	regenerateReport(reportId: number) {
		return this.reportHttpService.regenerateReport(reportId);
	}

	generateAppointmentStatisticReport(payload: ReportAppointmentStatisticReportPayload) {
		return this.reportHttpService.generateAppointmentStatisticReport(payload);
	}

	generatePreOrderReport(payload: ReportAppointmentPreOrderPayload) {
		return this.reportHttpService.generatePreOrderReport(payload);
	}

	generateVNDetailReport(payload: ReportOpdAndIpdVnDetailPayload) {
		return this.reportHttpService.generateVNDetailReport(payload);
	}

	generateADTReport(payload: ReportAdtReportPayload) {
		return this.reportHttpService.generateADTReport(payload);
	}

	generateORRequestReport(payload: ReportOpdAndIpdORRequestPayload) {
		return this.reportHttpService.generateORRequestReport(payload);
	}

	generateAppointmentDetailReport(payload: ReportOpdAndIpdAppointmentDetailPayload) {
		return this.reportHttpService.generateAppointmentDetailReport(payload);
	}

	generatePatientManagementReport(payload: ReportOpdAndIpdPatientManagementPayload) {
		return this.reportHttpService.generatePatientManagementReport(payload);
	}

	generateAdmitStatisticsBaseOnTypeReport(payload: any, type: string) {
		return this.reportHttpService.generateAdmitStatisticsBaseOnTypeReport(payload, type);
	}

	generatBillingStatisticReport(payload: ReportOpdAndIpdDoctorItemTypePayload) {
		return this.reportHttpService.generatBillingStatisticReport(payload);
	}
}
