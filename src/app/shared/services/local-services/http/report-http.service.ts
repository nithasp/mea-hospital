import { Observable } from "rxjs";
import { map } from "rxjs/operators";

import { Injectable } from "@angular/core";
import { setFilter } from "@shared/functions/form.functions";
import { IBaseV2, IDataV2 } from "@shared/models/interfaces/base/IBaseV2";
import { ICommonFiltersV2 } from "@shared/models/interfaces/base/IFiltersV2";
import { IReportDownloadDetail } from "@shared/models/interfaces/http/IReportDownloadDetail";
import { IReportAdtAdmitStatisticsReport } from "@shared/models/payload/report-adt-admit-statistics-report.payload";
import { IReportAdtANReport } from "@shared/models/payload/report-adt-an-report.payload";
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
import { BaseGatewayHttpService } from "@shared/services/global-services/base/base-gateway-http.service";
import { BaseHttpService } from "@shared/services/global-services/base/base-http.service";

@Injectable()
export class ReportHttpService {
	constructor(private baseHttpService: BaseHttpService, private baseGatewayHttpService: BaseGatewayHttpService) {}

	getDownloadedReports(userUuid: string, filters: ICommonFiltersV2 = {}): Observable<IDataV2<IReportDownloadDetail>> {
		return this.baseGatewayHttpService
			.patch<IBaseV2<IDataV2<IReportDownloadDetail>>>(
				`reports/report-download-detail/${userUuid}?${setFilter(filters)}`,
				{}
			)
			.pipe(map(response => response.data));
	}

	generateRegistrationAllRegisteredPatientReport(
		payload: ReportRegistrationAllRegisteredPatientReportPayload
	): Observable<string> {
		return this.baseGatewayHttpService
			.post<IBaseV2<string>>(`reports/print/registration`, payload)
			.pipe(map(response => response.data));
	}

	generateRegistrationMedicalRecordReport(payload: ReportRegistrationMedicalReportPayload): Observable<string> {
		return this.baseGatewayHttpService
			.post<IBaseV2<string>>(`reports/print/medical-record`, payload)
			.pipe(map(response => response.data));
	}

	generateAppointmentReport(payload: ReportAppointmentReportPayload): Observable<string> {
		return this.baseGatewayHttpService
			.post<IBaseV2<string>>(`reports/print/appointment-report`, payload)
			.pipe(map(response => response.data));
	}

	generateIcdVnReport(payload: ReportOpdAndIpdIcdVnReportPayload): Observable<string> {
		return this.baseGatewayHttpService
			.post<IBaseV2<string>>(`reports/print/vn-report`, payload)
			.pipe(map(response => response.data));
	}

	generateIcdDetailReport(payload: ReportOpdAndIpdIcdDetailReportPayload): Observable<string> {
		return this.baseGatewayHttpService
			.post<IBaseV2<string>>(`reports/print/icd-report`, payload)
			.pipe(map(response => response.data));
	}

	generateIcdSummaryReport(payload: ReportOpdAndIpdIcdSummaryReportPayload): Observable<string> {
		return this.baseGatewayHttpService
			.post<IBaseV2<string>>(`reports/print/summary-medical-code-report`, payload)
			.pipe(map(response => response.data));
	}

	generateOrderItemDetailsReport(payload: ReportOpdAndIpdOrderDetailReportPayload): Observable<string> {
		return this.baseGatewayHttpService
			.post<IBaseV2<string>>(`reports/print/order-item-detail-report`, payload)
			.pipe(map(response => response.data));
	}

	generateOrderItemSummaryReport(payload: ReportOpdAndIpdOrderSummaryReportPayload): Observable<string> {
		return this.baseGatewayHttpService
			.post<IBaseV2<string>>(`reports/print/order-item-summary-report`, payload)
			.pipe(map(response => response.data));
	}

	generateBedOccupancyReport(payload: ReportAdtBedOccupancyReportPayload): Observable<string> {
		return this.baseGatewayHttpService
			.post<IBaseV2<string>>(`reports/print/bed-occupied`, payload)
			.pipe(map(response => response.data));
	}

	generateANReport(payload: IReportAdtANReport): Observable<string> {
		return this.baseGatewayHttpService
			.post<IBaseV2<string>>(`reports/print/an-report`, payload)
			.pipe(map(response => response.data));
	}

	generateAdmitStatisticsReport(payload: IReportAdtAdmitStatisticsReport): Observable<string> {
		return this.baseGatewayHttpService
			.post<IBaseV2<string>>(`reports/admit-statistics/department/print`, payload)
			.pipe(map(response => response.data));
	}

	generateVisitStatisReport(payload: IReportOpdAndIpdVisitStatistiesReport): Observable<string> {
		return this.baseGatewayHttpService
			.post<IBaseV2<string>>(`reports/print/visit-statistics-report`, payload)
			.pipe(map(response => response.data));
	}

	regenerateReport(reportId: number): Observable<IDataV2<string>> {
		const filter = { id: reportId };
		return this.baseGatewayHttpService
			.patch<IBaseV2<IDataV2<string>>>(`reports/report-download-detail/regenerate?${setFilter(filter)}`, {})
			.pipe(map(response => response.data));
	}

	generateAppointmentStatisticReport(payload: ReportAppointmentStatisticReportPayload): Observable<string> {
		return this.baseGatewayHttpService
			.post<IBaseV2<string>>(`reports/print/appointment-statistics-report`, payload)
			.pipe(map(response => response.data));
	}

	generatePreOrderReport(payload: ReportAppointmentPreOrderPayload): Observable<string> {
		return this.baseGatewayHttpService
			.post<IBaseV2<string>>(`reports/print/pre-order-report-report`, payload)
			.pipe(map(response => response.data));
	}

	generateVNDetailReport(payload: ReportOpdAndIpdVnDetailPayload): Observable<string> {
		return this.baseGatewayHttpService
			.post<IBaseV2<string>>(`reports/print/vn-detail-report`, payload)
			.pipe(map(response => response.data));
	}

	generateADTReport(payload: ReportAdtReportPayload): Observable<string> {
		return this.baseGatewayHttpService
			.post<IBaseV2<string>>(`reports/print/patient-admission-report`, payload)
			.pipe(map(response => response.data));
	}

	generateORRequestReport(payload: ReportOpdAndIpdORRequestPayload): Observable<string> {
		return this.baseGatewayHttpService
			.post<IBaseV2<string>>(`reports/print/or-request-report`, payload)
			.pipe(map(response => response.data));
	}

	generateAppointmentDetailReport(payload: ReportOpdAndIpdAppointmentDetailPayload): Observable<string> {
		return this.baseGatewayHttpService
			.post<IBaseV2<string>>(`reports/print/appointment-detail-report`, payload)
			.pipe(map(response => response.data));
	}

	generatePatientManagementReport(payload: ReportOpdAndIpdPatientManagementPayload): Observable<string> {
		return this.baseGatewayHttpService
			.post<IBaseV2<string>>(`reports/print/patient-management-report`, payload)
			.pipe(map(response => response.data));
	}

	// Admit Statistics Report Base on Options
	generateAdmitStatisticsBaseOnTypeReport(payload: any, type: string): Observable<string> {
		return this.baseGatewayHttpService
			.post<IBaseV2<string>>(`reports/admit-statistics/${type}/print`, payload)
			.pipe(map(response => response.data));
	}

	generatBillingStatisticReport(payload: ReportOpdAndIpdDoctorItemTypePayload): Observable<string> {
		return this.baseGatewayHttpService
			.post<IBaseV2<string>>(`reports/print/doctor-order-item-statistics`, payload)
			.pipe(map(response => response.data));
	}
}
