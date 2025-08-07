// ApiClient.java
import com.google.gson.Gson;
import com.google.gson.reflect.TypeToken;
import java.net.*;
import java.io.*;
import java.util.List;

public class ApiClient {
    private final String base;

    public ApiClient(String base) { this.base = base; }

    public List<Photo> fetchPhotos(int artistId) throws IOException {
        URL url = new URL(base + "/artists/" + artistId + "/photos");
        HttpURLConnection conn = (HttpURLConnection) url.openConnection();
        conn.setRequestMethod("GET");
        if (conn.getResponseCode() != 200) throw new IOException("HTTP " + conn.getResponseCode());
        try (InputStreamReader r = new InputStreamReader(conn.getInputStream())) {
            return new Gson().fromJson(r, new TypeToken<List<Photo>>() {}.getType());
        }
    }
}
