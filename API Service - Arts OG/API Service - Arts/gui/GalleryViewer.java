import com.google.gson.Gson;
import com.google.gson.reflect.TypeToken;

import javax.swing.*;
import javax.swing.table.DefaultTableModel;
import java.awt.BorderLayout;
import java.io.InputStreamReader;
import java.net.HttpURLConnection;
import java.net.URL;
import java.util.List;
import java.util.Map;

public class GalleryViewer extends JFrame {
    private JTextField artistIdField;
    private JButton fetchButton;
    private JTable photoTable;
    private DefaultTableModel tableModel;

    private static final String API_BASE = "http://localhost:8080/api/v1";
    private static final Gson gson = new Gson();

    public GalleryViewer() {
        super("Photographic Gallery Viewer");
        setDefaultCloseOperation(EXIT_ON_CLOSE);
        setSize(600, 400);
        setLocationRelativeTo(null);
        initComponents();
    }

    private void initComponents() {
        artistIdField = new JTextField(10);
        fetchButton = new JButton("Fetch Photos");
        fetchButton.addActionListener(e -> fetchPhotos());

        JPanel controlPanel = new JPanel();
        controlPanel.add(new JLabel("Artist ID:"));
        controlPanel.add(artistIdField);
        controlPanel.add(fetchButton);

        tableModel = new DefaultTableModel(new String[]{"ID", "Title", "Date Taken", "Location"}, 0);
        photoTable = new JTable(tableModel);
        JScrollPane scrollPane = new JScrollPane(photoTable);

        getContentPane().add(controlPanel, BorderLayout.NORTH);
        getContentPane().add(scrollPane, BorderLayout.CENTER);
    }

    private void fetchPhotos() {
        String idText = artistIdField.getText().trim();
        if (idText.isEmpty()) {
            JOptionPane.showMessageDialog(this, "Enter an Artist ID", "Input Error", JOptionPane.WARNING_MESSAGE);
            return;
        }
        try {
            int artistId = Integer.parseInt(idText);
            SwingWorker<List<Map<String, Object>>, Void> worker = new SwingWorker<>() {
                @Override
                protected List<Map<String, Object>> doInBackground() throws Exception {
                    URL url = new URL(API_BASE + "/artists/" + artistId + "/photos");
                    HttpURLConnection conn = (HttpURLConnection) url.openConnection();
                    conn.setRequestMethod("GET");
                    if (conn.getResponseCode() != 200) {
                        throw new RuntimeException("HTTP " + conn.getResponseCode());
                    }
                    java.lang.reflect.Type listType = new TypeToken<List<Map<String, Object>>>() {}.getType();
                    return gson.fromJson(new InputStreamReader(conn.getInputStream()), listType);
                }

                @Override
                protected void done() {
                    try {
                        List<Map<String, Object>> photos = get();
                        updateTable(photos);
                    } catch (Exception ex) {
                        JOptionPane.showMessageDialog(GalleryViewer.this,
                                "Error: " + ex.getMessage(), "Fetch Error", JOptionPane.ERROR_MESSAGE);
                    }
                }
            };
            worker.execute();
        } catch (NumberFormatException ex) {
            JOptionPane.showMessageDialog(this, "Artist ID must be a number", "Input Error", JOptionPane.WARNING_MESSAGE);
        }
    }

    private void updateTable(List<Map<String, Object>> photos) {
        tableModel.setRowCount(0);
        for (Map<String, Object> p : photos) {
            tableModel.addRow(new Object[]{
                    p.get("id"), p.get("title"), p.get("dateTaken"), p.get("location")
            });
        }
    }

    public static void main(String[] args) {
        SwingUtilities.invokeLater(() -> new GalleryViewer().setVisible(true));
    }
}