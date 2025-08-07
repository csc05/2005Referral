// ApiClientTest.java
import org.junit.jupiter.api.Test;
import static org.junit.jupiter.api.Assertions.*;
import com.google.gson.Gson;
import com.google.gson.reflect.TypeToken;
import java.util.List;

public class ApiClientTest {
    @Test
    void testParsePhotos() {
        String json = "[{\"id\":1,\"title\":\"Test\",\"dateTaken\":\"2023-01-01T00:00:00\",\"location\":\"X\"}]";
        List<Photo> photos = new Gson().fromJson(json, new TypeToken<List<Photo>>(){}.getType());
        assertEquals(1, photos.size());
        assertEquals("Test", photos.get(0).title);
    }
}
