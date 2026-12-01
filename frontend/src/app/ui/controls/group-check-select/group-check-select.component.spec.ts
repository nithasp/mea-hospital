import { ComponentFixture, TestBed } from "@angular/core/testing";

import { GroupCheckSelectComponent } from "./group-check-select.component";

describe("GroupedCheckSelectComponent", () => {
	let component: GroupCheckSelectComponent;
	let fixture: ComponentFixture<GroupCheckSelectComponent>;

	beforeEach(async () => {
		await TestBed.configureTestingModule({
			imports: [GroupCheckSelectComponent]
		}).compileComponents();

		fixture = TestBed.createComponent(GroupCheckSelectComponent);
		component = fixture.componentInstance;
		fixture.detectChanges();
	});

	it("should create", () => {
		expect(component).toBeTruthy();
	});
});
