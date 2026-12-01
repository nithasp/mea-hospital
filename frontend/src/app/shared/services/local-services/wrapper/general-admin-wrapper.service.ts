import { BehaviorSubject, map, Observable } from "rxjs";

import { Injectable } from "@angular/core";
import { IPageableData } from "@shared/models/interfaces/base/IBase";
import { ICommonFilters, ICustomFilters } from "@shared/models/interfaces/base/IFilters";
import { IHoliday } from "@shared/models/interfaces/http/IHoliday";
import { HolidayPayload } from "@shared/models/payload/holiday.payload";
import { HolidayViewModel } from "@shared/models/view/holiday.view";
import { GeneralAdminHttpService } from "@shared/services/local-services/http/general-admin-http.service";
import { AnnouncementUserViewModel, AnnouncementViewModel } from "@shared/models/view/announcement.view";
import { AnnouncementPayload } from "@shared/models/payload/announcement.payload";
import { HolidayStatusPayload } from "@shared/models/payload/holiday-status.payload";

@Injectable()
export class GeneralAdminWrapperService {
	userAnnouncementCount$: BehaviorSubject<null> = new BehaviorSubject<null>(null);
	userAnnouncementData$: BehaviorSubject<null> = new BehaviorSubject<null>(null);
	constructor(private generalAdminHttpService: GeneralAdminHttpService) {}

	// Announcement
	updateUserAnnouncementCount() {
		this.userAnnouncementCount$.next(null);
	}
	updateUserAnnouncementData() {
		this.userAnnouncementData$.next(null);
	}

	getAnnouncementList(filter: ICommonFilters): Observable<IPageableData<AnnouncementViewModel>> {
		return this.generalAdminHttpService.getAnnouncementList(filter).pipe(
			map(response => {
				const { items, ...pagination } = response;
				const data = items.map(item => AnnouncementViewModel.mapFromHttp(item));
				return { items: data, ...pagination };
			})
		);
	}

	getAnnouncementCount(filters: ICustomFilters = {}): Observable<number> {
		return this.generalAdminHttpService.getAnnouncementListCount(filters);
	}

	addAnnouncement(payload: AnnouncementPayload): Observable<AnnouncementViewModel> {
		return this.generalAdminHttpService
			.addAnnouncement(payload)
			.pipe(map(response => AnnouncementViewModel.mapFromHttp(response)));
	}

	deleteAnnouncement(announcementIdUlid: string): Observable<{ status: boolean }> {
		return this.generalAdminHttpService.deleteAnnouncement(announcementIdUlid);
	}
	getUserAnnouncementList(userId: string, filter: ICommonFilters): Observable<IPageableData<AnnouncementViewModel>> {
		return this.generalAdminHttpService.getUserAnnouncementList(userId, filter).pipe(
			map(response => {
				const { items, ...pagination } = response;
				const data = items.map(item => AnnouncementViewModel.mapFromHttp(item));
				return { items: data, ...pagination };
			})
		);
	}

	getUserAnnouncementCount(userId: string, filters: ICustomFilters = {}): Observable<number> {
		return this.generalAdminHttpService.getUserAnnouncementListCount(userId, filters);
	}

	acknowledgeUserAnnouncement(userId: string, payload: { announcementIds: string[] }): Observable<{ status: boolean }> {
		return this.generalAdminHttpService.acknowledgeUserAnnouncement(userId, payload);
	}

	deleteUserAnnouncement(userId: string, payload: { announcementIds: string[] }): Observable<{ status: boolean }> {
		return this.generalAdminHttpService.deleteUserAnnouncement(userId, payload);
	}
	updateShowAnnouncmentStatus(userId: string): Observable<{ status: boolean }> {
		return this.generalAdminHttpService.updateShowAnnouncmentStatus(userId);
	}

	getHolidayList(filter: ICommonFilters): Observable<IPageableData<HolidayViewModel>> {
		return this.generalAdminHttpService.getHolidayList(filter).pipe(
			map(response => {
				const { items, ...pagination } = response;
				const data = items.map(element => HolidayViewModel.mapFromHttp(element));
				return { items: data, ...pagination };
			})
		);
	}

	getHolidayCount(filters: ICustomFilters = {}): Observable<number> {
		return this.generalAdminHttpService.getHolidayListCount(filters);
	}

	addHoliday(payload: HolidayPayload) {
		return this.generalAdminHttpService
			.addHoliday(payload)
			.pipe(map(response => HolidayViewModel.mapFromHttp(response)));
	}

  addStatusHoliday(payload: HolidayStatusPayload){
    return this.generalAdminHttpService
    .addStatusHoliday(payload)

  }

	getHolidayDetails(holidayId: string) {
		return this.generalAdminHttpService
			.getHolidayDetails(holidayId)
			.pipe(map(response => HolidayViewModel.mapFromHttp(response)));
	}

	inactiveHoliday(holidayId: string, payload: { holidayStatus: number }): Observable<IHoliday> {
		return this.generalAdminHttpService.inactiveHoliday(holidayId, payload).pipe(map(response => response));
	}

	deleteHoliday(holidayId: string) {
		return this.generalAdminHttpService.deleteHoliday(holidayId).pipe(map(response => response));
	}

	retrieveDeletedHoliday(holidayId: string) {
		return this.generalAdminHttpService.retrieveDeletedHoliday(holidayId).pipe(map(response => response));
	}
}
