package com.example.PGMS.dto;

import java.util.List;

import lombok.Data;

@Data
public class RoomDashboardDTO {
	
	private long roomId;
    private String roomNumber;
    private int sharing;
    private String status;

    private int totalBeds;
    private int occupiedBeds;
    private int availableBeds;

    private List<BedInfo> beds;

    // ---------- Inner DTO ----------
    public static class BedInfo {
    	
    	private long bedId;
        private String bedNumber;
        private String status;

        public long getBedId() {
			return bedId;
		}

		public void setBedId(long bedId) {
			this.bedId = bedId;
		}

		public String getBedNumber() {
            return bedNumber;
        }

        public void setBedNumber(String bedNumber) {
            this.bedNumber = bedNumber;
        }

        public String getStatus() {
            return status;
        }

        public void setStatus(String status) {
            this.status = status;
        }
    }

}

