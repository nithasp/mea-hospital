import { Injectable } from "@angular/core";
import { BaseGatewayHttpService } from "@shared/services/global-services/base/base-gateway-http.service";
import { BaseHttpService } from "@shared/services/global-services/base/base-http.service";
import { ICommonFilters, ICustomFilters } from "@shared/models/interfaces/base/IFilters";
import { setFilter } from "@shared/functions/form.functions";
import { map, Observable } from "rxjs";
import { IBase, IPageableData, IRecordCount } from "@shared/models/interfaces/base/IBase";
import { IHoliday, IHolidayStatus } from "@shared/models/interfaces/http/IHoliday";
import { HolidayPayload } from "@shared/models/payload/holiday.payload";
import { IAnnouncement, IAnnouncementUser } from "@shared/models/interfaces/http/IAnnouncement";
import { AnnouncementPayload } from "@shared/models/payload/announcement.payload";
import { HolidayStatusPayload } from "@shared/models/payload/holiday-status.payload";

@Injectable()
export class GeneralAdminHttpService {
	constructor(private baseHttpService: BaseHttpService, private baseGatewayHttpService: BaseGatewayHttpService) {}

	// Announcement

	getAnnouncementList(filter: ICustomFilters = {}): Observable<IPageableData<IAnnouncement>> {
		return this.baseHttpService
			.get<IBase<IPageableData<IAnnouncement>>>(`announcements`, setFilter(filter))
			.pipe(map(response => response.data));
	}

	getAnnouncementListCount(filters: ICustomFilters = {}): Observable<number> {
		return this.baseHttpService
			.get<IBase<IRecordCount>>(`announcements-count`, setFilter(filters))
			.pipe(map(response => response.data?.count || 0));
	}

	addAnnouncement(payload: AnnouncementPayload): Observable<IAnnouncement> {
		return this.baseHttpService
			.post<IBase<IAnnouncement>>(`announcements`, payload)
			.pipe(map(response => response.data));
	}

	deleteAnnouncement(announcementIdUlid: string): Observable<{ status: boolean }> {
		return this.baseHttpService
			.delete<IBase<{ status: boolean }>>(`announcements/${announcementIdUlid}`)
			.pipe(map(response => response.data));
	}

	getUserAnnouncementList(userId: string, filter: ICustomFilters = {}): Observable<IPageableData<IAnnouncement>> {
		return this.baseHttpService
			.get<IBase<IPageableData<IAnnouncement>>>(`users/${userId}/announcements`, setFilter(filter))
			.pipe(map(response => response.data));
	}

	getUserAnnouncementListCount(userId: string, filters: ICustomFilters = {}): Observable<number> {
		return this.baseHttpService
			.get<IBase<IRecordCount>>(`users/${userId}/announcements-count`, setFilter(filters))
			.pipe(map(response => response.data?.count || 0));
	}

	acknowledgeUserAnnouncement(userId: string, payload: { announcementIds: string[] }): Observable<{ status: boolean }> {
		return this.baseHttpService
			.patch<IBase<{ status: boolean }>>(`users/${userId}/announcements/acknowledge`, payload)
			.pipe(map(response => response.data));
	}

	deleteUserAnnouncement(userId: string, payload: { announcementIds: string[] }): Observable<{ status: boolean }> {
		return this.baseHttpService
			.delete<IBase<{ status: boolean }>>(`users/${userId}/announcements`, payload)
			.pipe(map(response => response.data));
	}

	updateShowAnnouncmentStatus(userId: string) {
		return this.baseHttpService
			.patch<IBase<{ status: boolean }>>(`users/${userId}/announcements`, {})
			.pipe(map(response => response.data));
	}

	// Holiday

	getHolidayList(filters: ICustomFilters = {}): Observable<IPageableData<IHoliday>> {
		const filter = setFilter(filters);
		return this.baseHttpService
			.get<IBase<IPageableData<IHoliday>>>(`holidays`, filter)
			.pipe(map(response => response.data));
	}

	getHolidayListCount(filters: ICustomFilters = {}): Observable<number> {
		const filter = setFilter(filters);
		return this.baseHttpService
			.get<IBase<IRecordCount>>(`holidays-count`, filter)
			.pipe(map(response => response.data?.count || 0));
	}

	addHoliday(payload: HolidayPayload): Observable<IHoliday> {
		return this.baseHttpService.post<IBase<IHoliday>>(`holidays`, payload).pipe(map(response => response.data));
	}

  addStatusHoliday(payload: HolidayStatusPayload): Observable<IHolidayStatus>{
    return this.baseGatewayHttpService.post<IBase<IHolidayStatus>>(`holiday_management/toggle`,payload).pipe(map(response => response.data));
  }

	getHolidayDetails(holidayId: string): Observable<IHoliday> {
		return this.baseHttpService.get<IBase<IHoliday>>(`holidays/${holidayId}`).pipe(map(response => response.data));
	}

	inactiveHoliday(holidayId: string, payload: { holidayStatus: number }): Observable<IHoliday> {
		return this.baseHttpService
			.patch<IBase<IHoliday>>(`holidays/${holidayId}/status`, payload)
			.pipe(map(response => response.data));
	}

	deleteHoliday(holidayId: string): Observable<{ status: true }> {
		return this.baseHttpService
			.delete<IBase<{ status: true }>>(`holidays/${holidayId}`)
			.pipe(map(response => response?.data));
	}

	retrieveDeletedHoliday(holidayId: string): Observable<IHoliday> {
		return this.baseHttpService
			.patch<IBase<IHoliday>>(`holidays/${holidayId}/retrieve`, {})
			.pipe(map(response => response.data));
	}
}
