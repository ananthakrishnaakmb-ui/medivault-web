package com.medivault.dao;

import com.medivault.model.Hospital;
import com.medivault.util.DBConnection;

import java.sql.*;
import java.util.ArrayList;
import java.util.List;

public class HospitalDAO {

    /** Returns all registered partner hospitals (ordered by hospital_id). */
    public List<Hospital> findAll() throws SQLException {
        String sql = "SELECT hospital_id, name, location, description FROM hospitals ORDER BY hospital_id";
        List<Hospital> list = new ArrayList<>();
        try (Connection conn = DBConnection.getConnection();
             Statement st = conn.createStatement();
             ResultSet rs = st.executeQuery(sql)) {
            while (rs.next()) {
                list.add(mapRow(rs));
            }
        }
        return list;
    }

    /** Searches hospitals by name or location. */
    public List<Hospital> search(String query) throws SQLException {
        if (query == null || query.isBlank()) {
            return findAll();
        }
        String sql = "SELECT hospital_id, name, location, description FROM hospitals " +
                     "WHERE name LIKE ? OR location LIKE ? ORDER BY hospital_id";
        List<Hospital> list = new ArrayList<>();
        String pattern = "%" + query.trim() + "%";
        try (Connection conn = DBConnection.getConnection();
             PreparedStatement ps = conn.prepareStatement(sql)) {
            ps.setString(1, pattern);
            ps.setString(2, pattern);
            try (ResultSet rs = ps.executeQuery()) {
                while (rs.next()) {
                    list.add(mapRow(rs));
                }
            }
        }
        return list;
    }

    private Hospital mapRow(ResultSet rs) throws SQLException {
        return new Hospital(
            rs.getInt("hospital_id"),
            rs.getString("name"),
            rs.getString("location"),
            rs.getString("description")
        );
    }
}
